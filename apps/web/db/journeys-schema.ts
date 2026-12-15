import { sql } from "drizzle-orm";
import { check, index, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { species } from "./species-schema";

/** One position of a tagged shark: latitude, longitude, and the time as Unix seconds (UTC). */
export type JourneyPoint = [lat: number, lon: number, atUnix: number];

/**
 * One tagged shark's estimated route, loaded by scripts/seed-journeys.ts from an open data set
 * listed in content/journeys.ts. All the published positions are kept, oldest first; the page
 * thins them when it draws. The tag number is the key inside a data set (researchers' nicknames
 * are not reliable), and the label ("Shark 1") is all visitors see.
 */
export const sharkJourneys = pgTable(
  "shark_journeys",
  {
    id: text("id").primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    speciesId: text("species_id")
      .notNull()
      .references(() => species.id, { onDelete: "restrict" }),
    /** Which data set this came from, matching a key in content/journeys.ts. */
    datasetKey: text("dataset_key").notNull(),
    /** The tag's own number (the Argos PTT), unique within the data set. */
    tagId: text("tag_id").notNull(),
    /** What visitors see, for example "Shark 3". */
    label: text("label").notNull(),
    /** The positions as [lat, lon, unix seconds], oldest first. */
    points: jsonb("points").$type<JourneyPoint[]>().notNull(),
  },
  (t) => [
    uniqueIndex("shark_journeys_dataset_tag_key").on(t.datasetKey, t.tagId),
    index("shark_journeys_species_idx").on(t.speciesId),
    check("shark_journeys_has_points", sql`jsonb_array_length(${t.points}) >= 1`),
  ],
);
