import { eq } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { sharkJourneys, type JourneyPoint } from "@/db/journeys-schema";
import { species } from "@/db/species-schema";
import { getDb } from "./db";

/*
 * The read for the journeys map on a species page. Callers run `await connection()` inside a
 * Suspense boundary first, like the other species reads, so nothing here touches the database
 * while the site builds. Cached for about an hour; the loader changes the data rarely.
 */

export interface StoredJourney {
  label: string;
  datasetKey: string;
  points: JourneyPoint[];
}

/** "Shark 2" before "Shark 10": sorts by the number in the label, not as text. */
function labelNumber(label: string): number {
  return Number(/\d+/.exec(label)?.[0] ?? 0);
}

export async function getJourneysForSpecies(slug: string): Promise<StoredJourney[]> {
  "use cache";
  cacheLife("hours");
  const rows = await getDb()
    .select({
      label: sharkJourneys.label,
      datasetKey: sharkJourneys.datasetKey,
      points: sharkJourneys.points,
    })
    .from(sharkJourneys)
    .innerJoin(species, eq(sharkJourneys.speciesId, species.id))
    .where(eq(species.slug, slug));
  return rows.sort((a, b) => labelNumber(a.label) - labelNumber(b.label));
}
