import type { JourneyPoint } from "@/db/journeys-schema";

/**
 * Pure rules for turning Fisheries and Oceans Canada tag files into journeys: reading the CSV,
 * checking every position, ordering, and thinning for drawing. No database and no network here, so
 * it is easy to test. The loader (scripts/seed-journeys.ts) does the downloading and storing.
 */

const MONTHS: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

/**
 * Reads a time like "16-Aug-2025 14:55:00" (day, English month, year, UTC) as Unix seconds.
 * The month is read from our own table, so it never depends on the machine's language settings.
 * (The data dictionary says month/day/year; the files really use this form.) Returns null for
 * anything else, including dates that do not exist such as 31-Feb.
 */
export function parseDfoDate(text: string): number | null {
  const m = /^(\d{1,2})-([A-Za-z]{3})-(\d{4}) (\d{2}):(\d{2}):(\d{2})$/.exec(text.trim());
  if (!m) return null;
  const month = MONTHS[m[2][0].toUpperCase() + m[2].slice(1).toLowerCase()];
  if (month === undefined) return null;
  const [day, year, hour, minute, second] = [m[1], m[3], m[4], m[5], m[6]].map(Number);
  const ms = Date.UTC(year, month, day, hour, minute, second);
  const d = new Date(ms);
  // Date.UTC rolls 31-Feb over into March; refuse that.
  if (
    d.getUTCDate() !== day ||
    d.getUTCMonth() !== month ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  )
    return null;
  return ms / 1000;
}

/** A small CSV reader: quoted fields, doubled quotes, CRLF or LF, and a leading byte-order mark. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== "") rows.push(row);
  }
  return rows;
}

export interface ParsedTrack {
  /** The tag's own number (the PTT), the same on every row of a file. */
  tagId: string;
  /** Oldest first, no repeated times. */
  points: JourneyPoint[];
}

export interface ParseResult {
  track: ParsedTrack | null;
  /** What is wrong, naming the file and line. Any problem means the whole data set is refused. */
  problems: string[];
}

/**
 * What identifies a tag inside a data set: its Argos tag number (PTT). One real file leaves that
 * column blank, so the researchers' own deployment name is the fallback (prefixed so it can never
 * be mistaken for a number). It is only ever a matching key in the database, never shown.
 */
function tagKey(ptt: string | undefined, deployId: string | undefined): string {
  const number = (ptt ?? "").trim();
  if (number) return number;
  const name = (deployId ?? "").trim();
  return name ? `deploy:${name}` : "";
}

/** Reads one tag's CSV file. */
export function parseTrackCsv(text: string, fileName: string): ParseResult {
  const problems: string[] = [];
  const rows = parseCsv(text);
  if (rows.length < 2) return { track: null, problems: [`${fileName}: no data rows`] };

  const header = rows[0].map((h) => h.trim());
  const dateCol = header.indexOf("Date");
  const latCol = header.findIndex((h) => h.toLowerCase() === "latitude");
  const lonCol = header.findIndex((h) => h.toLowerCase() === "longitude");
  const ptt = header.findIndex((h) => h.startsWith("Platform_Transmitter_Terminal"));
  const deployCol = header.indexOf("DeployID");
  for (const [name, col] of [
    ["Date", dateCol],
    ["Latitude", latCol],
    ["Longitude", lonCol],
    ["tag number (Platform_Transmitter_Terminal...)", ptt],
  ] as const) {
    if (col < 0) problems.push(`${fileName}: no ${name} column`);
  }
  if (problems.length) return { track: null, problems };

  const tagIds = new Set<string>();
  const byTime = new Map<number, JourneyPoint>();
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const where = `${fileName} line ${i + 1}`;
    const at = parseDfoDate(r[dateCol] ?? "");
    if (at === null) {
      problems.push(`${where}: unreadable date "${r[dateCol] ?? ""}"`);
      continue;
    }
    const lat = Number(r[latCol]);
    const lon = Number(r[lonCol]);
    if (r[latCol] === "" || r[lonCol] === "" || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      problems.push(`${where}: missing or unreadable latitude or longitude`);
      continue;
    }
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      problems.push(`${where}: position out of range (${lat}, ${lon})`);
      continue;
    }
    tagIds.add(tagKey(r[ptt], deployCol >= 0 ? r[deployCol] : undefined));
    if (!byTime.has(at)) byTime.set(at, [lat, lon, at]);
  }
  if (tagIds.size !== 1 || tagIds.has("")) {
    problems.push(`${fileName}: expected one tag number on every row, found ${tagIds.size}`);
  }
  if (problems.length) return { track: null, problems };

  const points = [...byTime.values()].sort((a, b) => a[2] - b[2]);
  return { track: { tagId: [...tagIds][0], points }, problems: [] };
}

/** Puts tracks in a steady order (first position, then tag number) and names them Shark 1, 2, ... */
export function labelTracks(
  tracks: ParsedTrack[],
): { tagId: string; label: string; points: JourneyPoint[] }[] {
  return [...tracks]
    .sort((a, b) => a.points[0][2] - b.points[0][2] || a.tagId.localeCompare(b.tagId))
    .map((t, i) => ({ ...t, label: `Shark ${i + 1}` }));
}

/** Checks a whole set of tracks together: the same tag in two files is a mistake. */
export function checkTracks(tracks: ParsedTrack[]): string[] {
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const t of tracks) {
    if (seen.has(t.tagId)) problems.push(`tag ${t.tagId} appears in more than one file`);
    seen.add(t.tagId);
  }
  return problems;
}

const DAY = 86400;

/**
 * Keeps about one position a day for drawing, always keeping the first and the last. The stored
 * data is never thinned; this runs when the page is built.
 */
export function thinForDrawing(points: JourneyPoint[], gapSeconds = DAY): JourneyPoint[] {
  if (points.length <= 2) return points;
  const out: JourneyPoint[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    if (points[i][2] - out[out.length - 1][2] >= gapSeconds) out.push(points[i]);
  }
  out.push(points[points.length - 1]);
  return out;
}

/**
 * Cuts a track wherever it jumps across the date line (longitude changes by more than 180
 * degrees between neighbours), so a map never draws a line straight across the world.
 */
export function splitAtDateLine(points: JourneyPoint[]): JourneyPoint[][] {
  const parts: JourneyPoint[][] = [];
  let current: JourneyPoint[] = [];
  for (const p of points) {
    const prev = current[current.length - 1];
    if (prev && Math.abs(p[1] - prev[1]) > 180) {
      parts.push(current);
      current = [];
    }
    current.push(p);
  }
  if (current.length) parts.push(current);
  return parts;
}
