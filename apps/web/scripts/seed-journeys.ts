/**
 * Loads tagged-shark journeys from the open data sets listed in content/journeys.ts into the
 * database. Safe to run again: each tag is matched by data set and tag number, its positions are
 * replaced, and a tag the publisher has dropped is removed.
 *
 *   pnpm --filter @sharkly/web seed:journeys                    load every data set
 *   pnpm --filter @sharkly/web seed:journeys -- --dry-run       download and check, store nothing
 *   pnpm --filter @sharkly/web seed:journeys -- --only dfo-white-shark --file C:/tmp/x/maps.zip
 *
 * It asks open.canada.ca for the record (to confirm the licence and find the file address), then
 * downloads the zip of per-tag CSV files. `--file` reads a zip you downloaded yourself instead,
 * for when a download is blocked. Nothing is stored unless every row of every file checks out.
 * It reads DATABASE_URL (from apps/web/.env.local, or the environment).
 */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { and, eq, notInArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { journeyDatasets, type JourneyDataset } from "../content/journeys";
import { speciesEntries } from "../content/species";
import { sharkJourneys } from "../db/journeys-schema";
import { species } from "../db/species-schema";
import { checkTracks, labelTracks, parseTrackCsv, type ParsedTrack } from "../lib/journeys";
import { readZip } from "../lib/zip";

const MAX_DOWNLOAD_BYTES = 50 * 1024 * 1024;

interface CkanResource {
  format?: string;
  url?: string;
  name_translated?: { en?: string };
  name?: string;
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

/** Problems with the content file itself, found before any network call. */
function checkContent(): string[] {
  const problems: string[] = [];
  const slugs = new Set(speciesEntries.map((s) => s.slug));
  for (const d of journeyDatasets) {
    if (!slugs.has(d.speciesSlug)) problems.push(`${d.key}: no species "${d.speciesSlug}"`);
    if (!/^https:\/\//.test(d.recordUrl)) problems.push(`${d.key}: recordUrl needs an https link`);
  }
  return problems;
}

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.json();
}

/** Asks the portal about the record, confirms the licence, and returns the zip's address. */
async function resolveFileUrl(d: JourneyDataset): Promise<string> {
  const api = `https://open.canada.ca/data/api/action/package_show?id=${d.recordId}`;
  const body = (await getJson(api)) as {
    result?: { license_title?: string; resources?: CkanResource[] };
  };
  const record = body.result;
  if (!record) throw new Error(`${d.key}: the portal returned no record`);
  if (record.license_title !== d.licence) {
    throw new Error(
      `${d.key}: the record's licence is "${record.license_title}", not "${d.licence}". Refusing to load.`,
    );
  }
  const want = d.resourceName.trim().toLowerCase();
  const match = (record.resources ?? []).find(
    (r) =>
      r.format === "CSV" &&
      (r.name_translated?.en ?? r.name ?? "").trim().toLowerCase() === want &&
      /^https:\/\/.+\.zip$/i.test(r.url ?? ""),
  );
  if (!match?.url) throw new Error(`${d.key}: no zipped CSV resource named "${d.resourceName}"`);
  return match.url;
}

async function download(url: string): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length > MAX_DOWNLOAD_BYTES) throw new Error(`${url} is larger than expected`);
  return bytes;
}

/** Reads every CSV in the zip into tracks, or throws with every problem found. */
function tracksFromZip(d: JourneyDataset, zip: Buffer): ParsedTrack[] {
  const tracks: ParsedTrack[] = [];
  const problems: string[] = [];
  for (const entry of readZip(zip)) {
    const base = entry.name.split(/[\\/]/).pop() ?? entry.name;
    if (!/\.csv$/i.test(base) || base.startsWith(".") || base.startsWith("~")) continue;
    const result = parseTrackCsv(entry.data.toString("utf8"), base);
    problems.push(...result.problems);
    if (result.track) tracks.push(result.track);
  }
  if (tracks.length === 0 && problems.length === 0) problems.push("the zip held no CSV files");
  problems.push(...checkTracks(tracks));
  if (problems.length > 0) {
    const shown = problems.slice(0, 20).map((p) => `  ${p}`);
    if (problems.length > 20) shown.push(`  ...and ${problems.length - 20} more`);
    throw new Error(`${d.key}: not loading, ${problems.length} problem(s):\n${shown.join("\n")}`);
  }
  return tracks;
}

function describe(tracks: ParsedTrack[]): string {
  const times = tracks.flatMap((t) => [t.points[0][2], t.points[t.points.length - 1][2]]);
  const day = (s: number) => new Date(s * 1000).toISOString().slice(0, 10);
  const points = tracks.reduce((n, t) => n + t.points.length, 0);
  return `${tracks.length} sharks, ${points} positions, ${day(Math.min(...times))} to ${day(Math.max(...times))}`;
}

async function main() {
  const contentProblems = checkContent();
  if (contentProblems.length > 0) {
    console.error(`Not loading anything. Fix these first:\n  ${contentProblems.join("\n  ")}`);
    process.exit(1);
  }
  const dryRun = process.argv.includes("--dry-run");
  const only = arg("--only");
  const file = arg("--file");
  if (file && !only) throw new Error("--file needs --only <dataset key> as well");
  const chosen = journeyDatasets.filter((d) => !only || d.key === only);
  if (chosen.length === 0) throw new Error(`No data set with key "${only}"`);

  // Download and check everything first; touch the database only if all of it is good.
  const loaded: { dataset: JourneyDataset; tracks: ParsedTrack[] }[] = [];
  for (const dataset of chosen) {
    const zip = file ? readFileSync(file) : await download(await resolveFileUrl(dataset));
    const tracks = tracksFromZip(dataset, zip);
    console.log(`${dataset.key}: ${describe(tracks)}`);
    loaded.push({ dataset, tracks });
  }
  if (dryRun) {
    console.log("Dry run: nothing stored.");
    return;
  }

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const pool = new pg.Pool({ connectionString: url, max: 1 });
  const db = drizzle(pool);
  try {
    await db.transaction(async (tx) => {
      for (const { dataset, tracks } of loaded) {
        const [row] = await tx
          .select({ id: species.id })
          .from(species)
          .where(eq(species.slug, dataset.speciesSlug));
        if (!row)
          throw new Error(
            `${dataset.key}: species "${dataset.speciesSlug}" is not in the database; run seed:content first`,
          );
        const labelled = labelTracks(tracks);
        for (const t of labelled) {
          const values = { speciesId: row.id, label: t.label, points: t.points };
          await tx
            .insert(sharkJourneys)
            .values({ id: randomUUID(), datasetKey: dataset.key, tagId: t.tagId, ...values })
            .onConflictDoUpdate({
              target: [sharkJourneys.datasetKey, sharkJourneys.tagId],
              set: { ...values, updatedAt: sql`now()` },
            });
        }
        // A tag the publisher no longer lists is removed, so the data set stays an exact copy.
        await tx.delete(sharkJourneys).where(
          and(
            eq(sharkJourneys.datasetKey, dataset.key),
            notInArray(
              sharkJourneys.tagId,
              labelled.map((t) => t.tagId),
            ),
          ),
        );
      }
    });
    const { rows } = await pool.query(
      "select dataset_key, count(*)::int as sharks, sum(jsonb_array_length(points))::int as points from shark_journeys group by dataset_key order by dataset_key",
    );
    for (const r of rows)
      console.log(`Stored ${r.dataset_key}: ${r.sharks} sharks, ${r.points} positions.`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
