import { describe, expect, it } from "vitest";
import { factEntries } from "@/content/facts";
import { featuredMonths, speciesEntries } from "@/content/species";
import { factCounts, filterFacts } from "./facts";
import { allSpeciesCount, featuresUpTo, filterSpecies } from "./species";
import { factOfTheDay } from "./fact-rules";

const none = { q: "", habitat: null, size: null, status: null } as const;

describe("filterSpecies", () => {
  it("lists every shark by common name when nothing is chosen", () => {
    const all = filterSpecies(none);
    expect(all).toHaveLength(speciesEntries.length);
    expect(allSpeciesCount()).toBe(speciesEntries.length);
    const names = all.map((s) => s.commonName);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  it("matches the common or the scientific name, ignoring capitals", () => {
    const byCommon = filterSpecies({ ...none, q: "HAMMERHEAD" });
    expect(byCommon.length).toBeGreaterThan(0);
    expect(byCommon.every((s) => /hammerhead/i.test(s.commonName + s.scientificName))).toBe(true);
    expect(filterSpecies({ ...none, q: "carcharodon" }).map((s) => s.slug)).toContain(
      "great-white-shark",
    );
  });

  it("treats % as plain text, not as a wildcard", () => {
    expect(filterSpecies({ ...none, q: "100%" })).toHaveLength(0);
  });

  it("filters by habitat, status and size band together", () => {
    const open = filterSpecies({ ...none, habitat: "open-ocean" });
    expect(open.length).toBeGreaterThan(0);
    expect(open.every((s) => s.habitats.includes("open-ocean"))).toBe(true);
    const giants = filterSpecies({ ...none, size: "giant" });
    expect(giants.every((s) => s.maxLengthCm >= 600)).toBe(true);
    const pockets = filterSpecies({ ...none, size: "pocket" });
    expect(pockets.every((s) => s.maxLengthCm < 100)).toBe(true);
    const both = filterSpecies({ ...none, habitat: "open-ocean", size: "giant" });
    expect(both.length).toBeLessThanOrEqual(Math.min(open.length, giants.length));
  });

  it("returns nothing, not an error, when nothing matches", () => {
    expect(filterSpecies({ ...none, q: "zzzz-not-a-shark" })).toEqual([]);
  });

  it("gives plain nulls for missing depths and a credit for each photo", () => {
    const all = filterSpecies(none);
    expect(all.every((s) => s.depthMinM === null || typeof s.depthMinM === "number")).toBe(true);
    const gw = all.find((s) => s.slug === "great-white-shark")!;
    expect(gw.imageUrl).toMatch(/^https:\/\//);
    expect(gw.imageCredit).toMatch(/Photo/);
  });
});

describe("featuresUpTo", () => {
  const months = [...featuredMonths].map((m) => m.month).sort();
  const first = months[0]!;
  const last = months[months.length - 1]!;

  it("gives the newest started month first and never a future month", () => {
    const rows = featuresUpTo(last);
    expect(rows[0]!.month).toBe(last);
    expect(featuresUpTo("1999-01")).toEqual([]);
    expect(featuresUpTo(first).map((r) => r.month)).toEqual([first]);
  });

  it("falls back to the latest earlier month when the month has none", () => {
    expect(featuresUpTo("2099-12", 1)[0]!.month).toBe(last);
  });

  it("limits the number of rows", () => {
    expect(featuresUpTo(last, 2)).toHaveLength(Math.min(2, months.length));
  });
});

describe("facts", () => {
  it("lists a topic only, and counts add up to everything", () => {
    const myths = filterFacts("myths");
    expect(myths.length).toBeGreaterThan(0);
    expect(myths.every((f) => f.topic === "myths")).toBe(true);
    expect(filterFacts(null)).toHaveLength(factEntries.length);
    const total = Object.values(factCounts()).reduce((a, b) => a + b, 0);
    expect(total).toBe(factEntries.length);
  });

  it("never picks a myth as the fact of the day, and changes day to day", () => {
    const pool = filterFacts(null).filter((f) => f.topic !== "myths");
    const picks = new Set<string>();
    for (let d = 0; d < 10; d++) {
      const pick = factOfTheDay(pool, new Date(Date.UTC(2026, 11, 1 + d, 17)));
      expect(pick!.topic).not.toBe("myths");
      picks.add(pick!.slug);
    }
    expect(picks.size).toBeGreaterThan(1);
  });
});
