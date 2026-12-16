import { cacheLife } from "next/cache";
import { featuredMonths, speciesEntries, type SpeciesEntry } from "@/content/species";
import { speciesImages } from "@/content/species-images";
import { creditText } from "./species-images";
import { currentFeatureMonth, sizeBandRange, type SpeciesFilters } from "./species-rules";

/*
 * Reads for the public species and Shark of the Month pages. They read the content files
 * (content/species.ts), not the database, so the pages can be built ahead of time and arrive
 * whole. The database copy is only needed where something points at a species row (journeys and
 * votes). "This month's shark" depends on the date, so those reads are cached for about an hour:
 * a new month shows within the hour, with no redeploy.
 */

/** A species as the pages use it: the written entry plus its photo and credit, and plain nulls. */
export type Species = Omit<SpeciesEntry, "depthMinM" | "depthMaxM"> & {
  /** The slug again, handy as a list key. */
  id: string;
  depthMinM: number | null;
  depthMaxM: number | null;
  imageUrl: string | null;
  imageCredit: string | null;
  imageCreditUrl: string | null;
};

export interface FeaturedShark {
  month: string;
  teaser: string;
  species: Species;
}

const allSpecies: Species[] = speciesEntries
  .map((s) => {
    const image = speciesImages[s.slug];
    return {
      ...s,
      id: s.slug,
      depthMinM: s.depthMinM ?? null,
      depthMaxM: s.depthMaxM ?? null,
      imageUrl: image?.url ?? null,
      imageCredit: image ? creditText(image) : null,
      imageCreditUrl: image?.filePage ?? null,
    };
  })
  .sort((a, b) => a.commonName.localeCompare(b.commonName));

const bySlug = new Map(allSpecies.map((s) => [s.slug, s]));

/** The species that match the filters, by common name. A name search ignores capitals. */
export function filterSpecies(filters: SpeciesFilters): Species[] {
  const q = filters.q.trim().toLowerCase();
  const size = filters.size ? sizeBandRange(filters.size) : null;
  return allSpecies.filter((s) => {
    if (q && !s.commonName.toLowerCase().includes(q) && !s.scientificName.toLowerCase().includes(q))
      return false;
    if (filters.habitat && !s.habitats.includes(filters.habitat)) return false;
    if (
      size &&
      (s.maxLengthCm < size.minCm || (size.maxCm !== null && s.maxLengthCm >= size.maxCm))
    )
      return false;
    if (filters.status && s.iucnStatus !== filters.status) return false;
    return true;
  });
}

export function allSpeciesCount(): number {
  return allSpecies.length;
}

export async function listSpecies(filters: SpeciesFilters): Promise<Species[]> {
  return filterSpecies(filters);
}

export async function countSpecies(): Promise<number> {
  return allSpecies.length;
}

export async function getSpeciesBySlug(slug: string): Promise<Species | null> {
  return bySlug.get(slug) ?? null;
}

/** The featured months up to and including `upToMonth`, newest first, with their species. */
export function featuresUpTo(upToMonth: string, limit?: number): FeaturedShark[] {
  const rows: FeaturedShark[] = [];
  for (const m of [...featuredMonths].sort((a, b) => b.month.localeCompare(a.month))) {
    if (m.month > upToMonth) continue;
    const shark = bySlug.get(m.slug);
    if (shark) rows.push({ month: m.month, teaser: m.teaser, species: shark });
    if (limit && rows.length >= limit) break;
  }
  return rows;
}

/**
 * This month's shark, or the most recent earlier one when this month has none. `isCurrent` says
 * which of the two it is. Null only when no month has ever been featured.
 */
export async function getCurrentFeature(): Promise<
  (FeaturedShark & { isCurrent: boolean }) | null
> {
  "use cache";
  cacheLife("hours");
  const month = currentFeatureMonth();
  const [latest] = featuresUpTo(month, 1);
  return latest ? { ...latest, isCurrent: latest.month === month } : null;
}

/** Every month that has started, newest first. Months in the future are never listed. */
export async function listArchive(): Promise<FeaturedShark[]> {
  "use cache";
  cacheLife("hours");
  return featuresUpTo(currentFeatureMonth());
}

/** The home page: the current shark plus up to three earlier ones. */
export async function getHomeFeatures(): Promise<{
  current: (FeaturedShark & { isCurrent: boolean }) | null;
  previous: FeaturedShark[];
}> {
  "use cache";
  cacheLife("hours");
  const month = currentFeatureMonth();
  const [latest, ...rest] = featuresUpTo(month, 4);
  return {
    current: latest ? { ...latest, isCurrent: latest.month === month } : null,
    previous: rest,
  };
}
