import { describe, expect, it } from "vitest";
import { journeyDatasets, LICENCE_STATEMENT, OPEN_GOVERNMENT_LICENCE } from "@/content/journeys";
import { speciesEntries } from "@/content/species";

describe("journey data sets", () => {
  it("each names a real species, an https record link and the licence we accept", () => {
    const slugs = new Set(speciesEntries.map((s) => s.slug));
    for (const d of journeyDatasets) {
      expect(slugs.has(d.speciesSlug), `${d.key}: species`).toBe(true);
      expect(d.recordUrl, d.key).toMatch(/^https:\/\/open\.canada\.ca\/data\/en\/dataset\//);
      expect(d.recordUrl, d.key).toContain(d.recordId);
      expect(d.licence, d.key).toBe(OPEN_GOVERNMENT_LICENCE);
      expect(d.licenceUrl, d.key).toMatch(/^https:\/\//);
      expect(d.resourceName.trim(), d.key).not.toBe("");
    }
  });

  it("has unique keys", () => {
    const keys = journeyDatasets.map((d) => d.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("keeps the credit the licence needs: its statement, the publisher's name, and no endorsement", () => {
    for (const d of journeyDatasets) {
      expect(d.attribution, d.key).toContain(LICENCE_STATEMENT);
      expect(d.attribution, d.key).toContain(d.publisher);
      expect(d.attribution.toLowerCase(), d.key).not.toMatch(/endorse|approved by|official/);
    }
  });
});
