import { describe, expect, it } from "vitest";
import type { JourneyPoint } from "@/db/journeys-schema";
import { areaText, buildJourneyMap, captionText } from "./journey-map";

const day = 86400;
const t0 = Date.UTC(2020, 0, 1) / 1000;
const route = (lat: number, lon: number, n = 5): JourneyPoint[] =>
  Array.from({ length: n }, (_, i) => [lat + i, lon + i, t0 + i * day]);

// A square of "land" around 40N, 60W, as [lon, lat, ...].
const land = [[-62, 38, -58, 38, -58, 42, -62, 42]];

describe("buildJourneyMap", () => {
  it("returns nothing when there are no journeys", () => {
    expect(buildJourneyMap([], land)).toBeNull();
    expect(buildJourneyMap([{ label: "Shark 1", points: [] }], land)).toBeNull();
  });

  it("fits the picture to the sharks' range and marks each route's start and end", () => {
    const map = buildJourneyMap(
      [
        { label: "Shark 1", points: route(35, -65) },
        { label: "Shark 2", points: route(36, -64) },
      ],
      land,
    )!;
    expect(map.width).toBe(1000);
    expect(map.height).toBeGreaterThan(300);
    expect(map.tracks.map((t) => t.label)).toEqual(["Shark 1", "Shark 2"]);
    for (const t of map.tracks) {
      expect(t.d).toMatch(/^M\d+ \d+l-?\d+ -?\d+/);
      // Positions stay inside the picture.
      for (const [x, y] of [t.start, t.end]) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(map.width);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(map.height);
      }
    }
    // North is up: a later position further north has a smaller y.
    expect(map.tracks[0].end[1]).toBeLessThan(map.tracks[0].start[1]);
    // East is right.
    expect(map.tracks[0].end[0]).toBeGreaterThan(map.tracks[0].start[0]);
    expect(map.land).toMatch(/^M.*z$/);
  });

  it("leaves out land that is nowhere near the picture", () => {
    const far = [[100, -30, 101, -30, 101, -29]];
    expect(buildJourneyMap([{ label: "Shark 1", points: route(35, -65) }], far)!.land).toBe("");
  });

  it("cuts a route that crosses the date line instead of drawing across the world", () => {
    const across: JourneyPoint[] = [
      [10, 170, t0],
      [11, 179, t0 + 2 * day],
      [12, -179, t0 + 4 * day],
      [13, -170, t0 + 6 * day],
    ];
    const map = buildJourneyMap([{ label: "Shark 1", points: across }], [])!;
    expect(map.tracks[0].d.match(/M/g)).toHaveLength(2);
  });
});

describe("captions", () => {
  const map = buildJourneyMap([{ label: "Shark 1", points: route(22, -91, 10) }], land)!;

  it("says how many sharks, the dates and the newest position", () => {
    expect(captionText(map.summary)).toBe(
      "Estimated routes of 1 tagged shark, January 2020 to January 2020. Latest position loaded: 10 January 2020.",
    );
    const two = buildJourneyMap(
      [
        { label: "Shark 1", points: route(22, -91, 3) },
        { label: "Shark 2", points: route(30, -80, 3) },
      ],
      land,
    )!;
    expect(captionText(two.summary)).toContain("2 tagged sharks");
  });

  it("describes the area in words", () => {
    expect(areaText(map.summary)).toBe("from 22°N to 31°N and 91°W to 82°W");
  });
});
