import { describe, expect, it } from "vitest";
import type { JourneyPoint } from "@/db/journeys-schema";
import {
  checkTracks,
  labelTracks,
  parseCsv,
  parseDfoDate,
  parseTrackCsv,
  splitAtDateLine,
  thinForDrawing,
} from "./journeys";

// The real files start with a byte-order mark and quote some empty fields.
const HEADER =
  "﻿DeployID,Platform_Transmitter_Terminal_Terminal_de_l_émetteur_de_la_plate,Date,Observation_Type,Latitude,Longitude";
const csv = (...lines: string[]) => [HEADER, ...lines].join("\r\n");

describe("parseDfoDate", () => {
  it("reads day, English month and year as UTC seconds", () => {
    expect(parseDfoDate("16-Aug-2025 14:55:00")).toBe(Date.UTC(2025, 7, 16, 14, 55, 0) / 1000);
    expect(parseDfoDate("1-Jan-2016 00:00:00")).toBe(Date.UTC(2016, 0, 1) / 1000);
  });

  it("refuses other forms and dates that do not exist", () => {
    expect(parseDfoDate("08/16/2025 14:55:00")).toBeNull();
    expect(parseDfoDate("31-Feb-2025 10:00:00")).toBeNull();
    expect(parseDfoDate("16-Foo-2025 10:00:00")).toBeNull();
    expect(parseDfoDate("16-Aug-2025 25:00:00")).toBeNull();
    expect(parseDfoDate("")).toBeNull();
  });
});

describe("parseCsv", () => {
  it("handles quotes, doubled quotes, CRLF and a byte-order mark", () => {
    expect(parseCsv('﻿a,b\r\n"x,y","he said ""hi"""\r\n,"",z\r\n')).toEqual([
      ["a", "b"],
      ["x,y", 'he said "hi"'],
      ["", "", "z"],
    ]);
  });
});

describe("parseTrackCsv", () => {
  it("reads a good file, ordered by time with repeated times dropped", () => {
    const text = csv(
      "Name  A,284548,17-Aug-2025 00:00:00,None,47.65,-61.175",
      'Name  A,284548,16-Aug-2025 14:55:00,"User",47.8,-61.375',
      "Name  A,284548,17-Aug-2025 00:00:00,None,47.65,-61.175",
    );
    const { track, problems } = parseTrackCsv(text, "a.csv");
    expect(problems).toEqual([]);
    expect(track?.tagId).toBe("284548");
    expect(track?.points).toEqual([
      [47.8, -61.375, Date.UTC(2025, 7, 16, 14, 55) / 1000],
      [47.65, -61.175, Date.UTC(2025, 7, 17) / 1000],
    ]);
  });

  it("refuses an impossible latitude or longitude and names the line", () => {
    const text = csv(
      "N,1,16-Aug-2025 14:55:00,User,47.8,-61.375",
      "N,1,17-Aug-2025 14:55:00,User,91.2,-61.375",
      "N,1,18-Aug-2025 14:55:00,User,47.8,-190",
    );
    const { track, problems } = parseTrackCsv(text, "bad.csv");
    expect(track).toBeNull();
    expect(problems).toHaveLength(2);
    expect(problems[0]).toContain("bad.csv line 3");
    expect(problems[1]).toContain("bad.csv line 4");
  });

  it("refuses missing positions, bad dates, missing columns and mixed tag numbers", () => {
    expect(parseTrackCsv(csv("N,1,16-Aug-2025 14:55:00,User,,"), "f.csv").problems[0]).toMatch(
      /line 2.*latitude/,
    );
    expect(parseTrackCsv(csv("N,1,yesterday,User,47,-61"), "f.csv").problems[0]).toMatch(/date/);
    expect(parseTrackCsv("a,b\n1,2", "f.csv").problems[0]).toMatch(/no Date column/);
    const mixed = csv("N,1,16-Aug-2025 14:55:00,U,47,-61", "N,2,17-Aug-2025 14:55:00,U,47,-61");
    expect(parseTrackCsv(mixed, "f.csv").problems[0]).toMatch(/one tag number/);
  });

  it("falls back to the deployment name when the tag number is blank, and refuses neither", () => {
    const blank = csv(
      "Name  B,,16-Aug-2025 14:55:00,User,47,-61",
      "Name  B,,17-Aug-2025 14:55:00,U,47,-61",
    );
    expect(parseTrackCsv(blank, "f.csv").track?.tagId).toBe("deploy:Name  B");
    const neither = csv(",,16-Aug-2025 14:55:00,User,47,-61");
    expect(parseTrackCsv(neither, "f.csv").track).toBeNull();
    expect(parseTrackCsv(neither, "f.csv").problems[0]).toMatch(/one tag number/);
  });
});

describe("tracks together", () => {
  const pts = (t: number): JourneyPoint[] => [[40, -60, t]];

  it("names sharks by first position, then tag number", () => {
    const labelled = labelTracks([
      { tagId: "b", points: pts(200) },
      { tagId: "a", points: pts(100) },
      { tagId: "c", points: pts(200) },
    ]);
    expect(labelled.map((t) => [t.label, t.tagId])).toEqual([
      ["Shark 1", "a"],
      ["Shark 2", "b"],
      ["Shark 3", "c"],
    ]);
  });

  it("flags the same tag in two files", () => {
    expect(
      checkTracks([
        { tagId: "1", points: pts(1) },
        { tagId: "1", points: pts(2) },
      ]),
    ).toEqual(["tag 1 appears in more than one file"]);
    expect(checkTracks([{ tagId: "1", points: pts(1) }])).toEqual([]);
  });
});

describe("thinForDrawing", () => {
  const every2h: JourneyPoint[] = Array.from({ length: 12 * 10 + 1 }, (_, i) => [
    40 + i / 100,
    -60,
    i * 7200,
  ]); // 10 days of points, one every 2 hours

  it("keeps about one a day and always the first and last", () => {
    const thin = thinForDrawing(every2h);
    expect(thin[0]).toBe(every2h[0]);
    expect(thin[thin.length - 1]).toBe(every2h[every2h.length - 1]);
    expect(thin.length).toBeGreaterThanOrEqual(10);
    expect(thin.length).toBeLessThanOrEqual(12);
  });

  it("leaves very short tracks alone", () => {
    const two = every2h.slice(0, 2);
    expect(thinForDrawing(two)).toEqual(two);
  });
});

describe("splitAtDateLine", () => {
  it("cuts a track that jumps across the date line and keeps ordinary ones whole", () => {
    const across: JourneyPoint[] = [
      [10, 170, 1],
      [11, 179, 2],
      [12, -179, 3],
      [13, -170, 4],
    ];
    expect(splitAtDateLine(across).map((p) => p.length)).toEqual([2, 2]);
    const plain: JourneyPoint[] = [
      [10, -60, 1],
      [11, -50, 2],
    ];
    expect(splitAtDateLine(plain)).toEqual([plain]);
    expect(splitAtDateLine([])).toEqual([]);
  });
});
