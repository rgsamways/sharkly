import type { JourneyPoint } from "@/db/journeys-schema";
import { splitAtDateLine, thinForDrawing } from "./journeys";

/**
 * The geometry of a journeys map: where each position lands on the picture, the land outline, and
 * the numbers for the caption. Pure functions, so they can be tested without a page.
 *
 * The map is a plain equirectangular picture with longitude scaled by the cosine of the middle
 * latitude, so shapes are not stretched sideways. The picture is fitted to the sharks' own range.
 */

export interface MapJourney {
  label: string;
  /** Oldest first. */
  points: JourneyPoint[];
}

export interface MapTrack {
  label: string;
  /** SVG path data for the whole route (several pieces if it crosses the date line). */
  d: string;
  start: [number, number];
  end: [number, number];
}

export interface BuiltMap {
  width: number;
  height: number;
  /** SVG path data for the land. */
  land: string;
  tracks: MapTrack[];
  summary: {
    count: number;
    /** Unix seconds of the earliest position, and of the latest position loaded. */
    firstAt: number;
    lastAt: number;
    /** The area covered, in degrees. */
    south: number;
    north: number;
    west: number;
    east: number;
  };
}

export const MAP_WIDTH = 1000;
const PADDING_DEGREES = 4;

/**
 * SVG path data for a run of points: one absolute "M", then relative "l" steps between whole
 * pixels (a picture 1000 wide needs no finer), skipping steps that do not move. This is a lot
 * smaller than writing every point out in full.
 */
function pathData(points: [number, number][], close = false): string {
  if (points.length === 0) return "";
  let d = `M${points[0][0]} ${points[0][1]}`;
  const steps: string[] = [];
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    if (dx !== 0 || dy !== 0) steps.push(`${dx} ${dy}`);
  }
  if (steps.length) d += `l${steps.join(" ")}`;
  return close ? `${d}z` : d;
}

export function buildJourneyMap(journeys: MapJourney[], landRings: number[][]): BuiltMap | null {
  const all = journeys.flatMap((j) => j.points);
  if (journeys.length === 0 || all.length === 0) return null;

  let south = 90,
    north = -90,
    west = 180,
    east = -180,
    firstAt = Infinity,
    lastAt = -Infinity;
  for (const [lat, lon, at] of all) {
    south = Math.min(south, lat);
    north = Math.max(north, lat);
    west = Math.min(west, lon);
    east = Math.max(east, lon);
    firstAt = Math.min(firstAt, at);
    lastAt = Math.max(lastAt, at);
  }

  const lat0 = Math.max(-85, south - PADDING_DEGREES);
  const lat1 = Math.min(85, north + PADDING_DEGREES);
  const lon0 = west - PADDING_DEGREES;
  const lon1 = east + PADDING_DEGREES;
  const k = Math.cos((((lat0 + lat1) / 2) * Math.PI) / 180);
  const scale = MAP_WIDTH / ((lon1 - lon0) * k);
  const height = Math.round((lat1 - lat0) * scale);

  const px = (lon: number, lat: number): [number, number] => [
    Math.round((lon - lon0) * k * scale),
    Math.round((lat1 - lat) * scale),
  ];

  const land = landRings
    .filter((ring) => {
      // Keep a ring only if some part of it can fall inside the picture.
      for (let i = 0; i < ring.length; i += 2) {
        if (ring[i] >= lon0 && ring[i] <= lon1 && ring[i + 1] >= lat0 && ring[i + 1] <= lat1)
          return true;
      }
      return false;
    })
    .map((ring) => {
      const pts: [number, number][] = [];
      for (let i = 0; i < ring.length; i += 2) pts.push(px(ring[i], ring[i + 1]));
      return pathData(pts, true);
    })
    .join("");

  const tracks: MapTrack[] = journeys
    .filter((j) => j.points.length > 0)
    .map((j) => {
      const thin = thinForDrawing(j.points);
      const d = splitAtDateLine(thin)
        .map((part) => pathData(part.map(([lat, lon]) => px(lon, lat))))
        .join("");
      const first = thin[0];
      const last = thin[thin.length - 1];
      return {
        label: j.label,
        d,
        start: px(first[1], first[0]),
        end: px(last[1], last[0]),
      };
    });

  return {
    width: MAP_WIDTH,
    height,
    land,
    tracks,
    summary: { count: tracks.length, firstAt, lastAt, south, north, west, east },
  };
}

/** "October 2016" */
export function monthYear(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleDateString("en-CA", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "25 December 2025" */
export function dayMonthYear(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const degrees = (n: number, pos: string, neg: string) =>
  `${Math.round(Math.abs(n))}°${n >= 0 ? pos : neg}`;

/** The area in words for people who cannot see the map, for example "from 22°N to 52°N and 91°W to 43°W". */
export function areaText(s: BuiltMap["summary"]): string {
  return `from ${degrees(s.south, "N", "S")} to ${degrees(s.north, "N", "S")} and ${degrees(s.west, "E", "W")} to ${degrees(s.east, "E", "W")}`;
}

/** The one line under the map: how many sharks, the dates, and when the newest position is from. */
export function captionText(s: BuiltMap["summary"]): string {
  const sharks = s.count === 1 ? "1 tagged shark" : `${s.count} tagged sharks`;
  return `Estimated routes of ${sharks}, ${monthYear(s.firstAt)} to ${monthYear(s.lastAt)}. Latest position loaded: ${dayMonthYear(s.lastAt)}.`;
}
