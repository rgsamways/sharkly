## Context

Species profiles are server-rendered pages under `app/(site)/sharks/[slug]`. Content such as species, facts and photos lives in `apps/web/content/*.ts`, is checked and loaded into Postgres by `scripts/seed-species.ts` (`seed:content`), and the site reads only from the database. `/credits` already exists for photos. No map or charting library is installed. See proposal.md for why and what.

The source data is three Fisheries and Oceans Canada (DFO) datasets on open.canada.ca. Each record offers a "GPE3 location estimates" file as CSV, KMZ and a geodatabase, plus a data dictionary CSV. GPE3 is a way of estimating a position from tag light and sea-surface temperature, so these are modelled estimates, not GPS fixes. This proposal has **not** downloaded any file; the column layout below is a plan to confirm, not a fact.

### What the white shark files actually contain (read on 2026-12-15)

The white shark "GPE3 location estimates" download is a **zip of 31 CSV files, one per tag**, not a single CSV. Checked across all of them:

- 17,075 rows, every one with a usable latitude and longitude (none empty or out of range), no duplicate times within a tag, and rows already in time order. Between 125 and 1,866 points per tag, roughly one every 2 hours, and many rows are model output for times with no observation.
- Dates run from 2016-10-17 to **2025-12-25**. The newest position is almost a year old, so "latest position loaded" will honestly read as late 2025 even though the record was modified in October 2026. Four tags end within 60 days of that last date.
- Latitude 22.4 to 51.6, longitude -90.6 to -43.4: the northwest Atlantic and the Gulf of Mexico. Nothing crosses the date line.
- Columns: `DeployID`, a long `Platform_Transmitter_Terminal_...` column (the tag's PTT number), `Date`, an observation type and several measurements we do not use, then `Latitude` and `Longitude` last. Files start with a byte-order mark.
- `Date` looks like `16-Aug-2025 14:55:00` (day, English month abbreviation, year). The data dictionary says month/day/year, which is wrong for these files. The parser must read the month name itself and not depend on the machine's locale.
- `DeployID` is a friendly name set by researchers, is sometimes blank or shared (26 distinct values across 31 files), and some contain nicknames. It cannot identify a tag. The PTT number is the same on every row of a file and is the key, except that one file (a 2024 deployment) leaves it blank. For that one the researchers' deployment name is the fallback key, stored with a `deploy:` prefix and never shown. Labels stay "Shark 1, 2, 3".
- There is **no error range** on a position. The dictionary calls each one the "maximum likelihood point estimate". The page therefore says in words that positions are estimates and can be off.
- The record text says 30 tags (and, elsewhere, "22 of 27 reported"); the files hold 31. The page's numbers come from the data we loaded, not from the record's prose.

Two consequences are built into the decisions below: 17,000 points is more than expected, so the map **draws about one position a day**, not every row; and the loader must unzip.

### What the licence says (read on 2026-12-15)

The Open Government Licence - Canada grants a worldwide, perpetual licence to use the information "including for commercial purposes", to copy, modify, publish and adapt it for any lawful purpose. Conditions that matter here:

- **Attribution:** acknowledge the source, using any attribution statement the provider specifies and, where possible, a link to the licence. The white shark record specifies none, so the licence's own wording applies: "Contains information licensed under the Open Government Licence – Canada." We also name Fisheries and Oceans Canada and link to the dataset record.
- **No suggestion of endorsement:** we may not suggest DFO endorses Sharkly or our use of the data, and the licence grants no right to DFO's names or logos as symbols. We name DFO in text as the source and use no logo.
- **No warranty:** the information is provided as is. Our "estimates can be off" wording suits this.
- Breaking a term ends the licence automatically, so the credit stays in one place in code and is checked by a test.

## Goals / Non-Goals

**Goals:**

- A journeys map that loads fast, works on a phone, needs no third-party requests, and cannot be mistaken for live tracking.
- Data loaded from the publisher's files by a repeatable, checked script, and stored in our database.

**Non-Goals:**

- Zoom, pan, animation or a time slider.
- Depth and temperature series, sightings, or dart-tag data.
- Any live feed. OCEARCH is a separate follow-up that needs their permission.

## Decisions

**1. Draw the map as inline SVG, with no map library.**
Tracks are a few hundred to a few thousand points in an ocean region, so a static picture is enough. SVG means no tile server (no request leaves the site, which the spec requires and keeps `/privacy` accurate), no client JavaScript to ship (see 1a for the selection), text that can carry a description for screen readers, and nothing new to keep updated.
_Alternative: Leaflet or MapLibre with tiles._ Zoom and pan are nice, but tiles come from a third party, the bundle grows, and it needs a client component and a tile provider's terms. It could be added later on top of the same stored data.

**1a. All paths are drawn together in one soft colour, and a visitor taps a shark's name to highlight one.**
A mockup with five sharks looked good in five colours, but the white shark set has about 30 tags, and 30 coloured lines would be a tangle with an unreadable legend. Instead every path is drawn thin and pale, and a list of "Shark 1, 2, 3 ..." sits under the map. Picking a name draws that shark's path thick and in colour, fades the rest, and marks its first and last position; "Show all" goes back. The list is also the text version of the map for screen readers.
It is built as a group of native radio buttons (one per shark, plus "All"), styled as buttons at least 44px tall, with CSS `:has()` choosing which path to emphasise. That keeps the page server-rendered with no client JavaScript, and gives keyboard and screen-reader behaviour for free (arrow keys move between sharks). The small per-shark style rules are generated on the server next to the SVG.
_Alternative: a small client component holding "selected shark" in state._ Fine too and easier to extend (for example, showing a shark's dates beside the map), but it ships JavaScript for a picture. If `:has()` proves awkward in testing, fall back to this; the specs do not change.
_Alternative: one small map per shark._ Clear, but 30 maps on a page is long, and loses seeing the shared range.

**2. Coastlines come from Natural Earth, bundled as a small simplified file.**
Natural Earth is public domain. A 1:50m land outline cropped to the area each species' tracks cover is tens of kilobytes. It is committed to the repo as a content file and drawn behind the tracks.
_Alternative: no coastline._ Paths alone are unreadable. _Alternative: draw land from a library at request time._ Adds a dependency for one picture.

**3. One database row per tagged shark, with its points in a JSON column.**
A new `shark_journeys` table: id, species id, dataset key, the tag's PTT number (the key within a dataset), an anonymous label ("Shark 1"), and `points` (an array of latitude, longitude and date). The page reads a species' rows in one query. Reloading a tag replaces its whole array, which satisfies "no duplicates, and new positions are picked up" without row-level bookkeeping. Rows are unique on dataset and PTT.
All points are stored as published (about 17,000 for white shark, a few hundred kilobytes). The page thins them for drawing, keeping roughly one per day plus each track's first and last position, so the SVG stays tens of kilobytes. Thinning happens at read time so the stored data is never lossy.
_Alternative: one row per position._ Tens of thousands of rows for a picture, and a harder idempotent load.

**4. Tag numbers are not shown.**
Sharks are labelled "Shark 1, 2, 3" in a stable order. Tag IDs mean nothing to visitors and would add a reason for someone to ask whether we are identifying individual animals.

**5. The dataset list is a content file; the seed resolves file addresses from the publisher.**
`content/journeys.ts` lists, per species: dataset key, record link, licence, attribution line and the resource name to look for. The seed asks open.canada.ca's package API for that record, picks the CSV-format resource named "GPE3 location estimates" (a zip of per-tag CSV files), and downloads and unzips it in memory, so a changed file address does not break it. It reads only files ending `.csv` inside the zip and ignores paths, so a hostile zip cannot write anywhere. Loading is refused unless the licence is "Open Government Licence - Canada", the record link is https, and every latitude and longitude is in range. A `--file` option reads a local download instead, for when the fetch is blocked (IUCN blocked Node's fetch earlier; `curl` worked).
_Alternative: commit the CSVs._ Larger repo, and stale; the white shark set is still growing.

**6. The first task was to download the files and read them.**
Done; the findings are at the top of this document. There is no error range, so the page states the limit in words.

**7. Projection and the date line.**
An equirectangular projection fitted to each species' bounding box. White shark data stays between -91° and -43° longitude and never nears the date line. Mako and Greenland have not been read yet, so the drawing code still splits a track that crosses ±180°, and the follow-up for those species checks it.

**8. Wording is part of the feature.**
The text beside the map says "estimated routes of N tagged sharks, [first date] to [last date]; latest position loaded [date]" and "These are past journeys, not where the sharks are now." Nothing says "is", "currently" or "now" about a shark.

## Risks / Trade-offs

- [Visitors read the map as live] → Fixed wording beside it, dated summary line, and a spec requirement; no "live" styling such as pulsing dots.
- [Estimated positions can be far from the truth, and some fall on land] → Say they are estimates; do not clip or "fix" points; read the data dictionary for an error field and show it if present.
- [The publisher changes columns or moves files] → The seed fails loudly, naming the problem, and the site keeps the last good data in the database.
- [A downloaded file has bad rows] → Whole-dataset refusal with the row named, rather than silently dropping rows.
- [The credit is dropped or reworded and the licence ends] → The attribution string lives in one content file and a unit test checks it contains the licence statement, DFO's name and a record link.
- [A static map feels basic] → Accepted for a first version; the stored data supports an interactive map later.
- [Thirty overlapping paths are hard to read] → Thin pale paths by default and tap-to-highlight (1a); check the real white shark data before settling line weights.
- [The mockup's coastline file was about 175 KB uncropped] → Crop to each species' area and simplify; the task list checks the size.

## Migration Plan

1. Run the additive migration (one new table) against production before the merge, as a separate small command.
2. Merge; CI builds as usual.
3. Run `seed:content` once, then the journey loader for the white shark dataset. Check the page on the live site at phone width.
4. Add mako and Greenland in the same way, in this change or a follow-up pull request, as Robin prefers.
5. Rollback: the page hides the map when a species has no rows, so deleting the rows removes the feature without a deploy. The table can stay.

## Open Questions

None. The data and the licence have been read; see the findings near the top.
