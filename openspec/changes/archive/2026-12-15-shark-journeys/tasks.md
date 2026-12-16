## 1. Confirm the data and the licence

- [x] 1.1 Download the white shark "GPE3 location estimates" CSV and its data dictionary into a scratch folder outside the repo, and record in a note: the columns, how a tag is identified, date format, whether an error range exists, and whether any track crosses ±180° longitude; verify the findings are written into design.md and any surprise has updated the specs first
- [x] 1.2 Read the Open Government Licence - Canada text and write down the exact attribution wording it asks for; verify the wording is recorded in design.md and Robin has seen it
- [x] 1.3 Robin approved the simple SVG map and tap-to-highlight after seeing a mockup (2026-12-15). Assumption: this change ships white shark only, and mako and Greenland follow in a separate pull request; verify the assumption is noted in the proposal

## 2. Data

- [x] 2.1 Add the `shark_journeys` table (species, dataset key, PTT number, anonymous label, points as latitude, longitude and date), unique on dataset and PTT, generate the migration, and verify it applies to the local database
- [x] 2.2 Write `content/journeys.ts` listing each dataset with species, record link, licence, attribution line and resource name, plus a unit test that every entry has an https record link, the Open Government Licence - Canada, a real species slug and an attribution line; verify `pnpm test` passes
- [x] 2.3 Write the pure parsing and checking rules in `lib/journeys.ts` (read the per-tag CSV rows, key a tag by its PTT number, parse dates like `16-Aug-2025 14:55:00` without relying on locale, thin to about one position a day plus first and last, order by date, reject latitude outside -90 to 90 or longitude outside -180 to 180, split a track at the date line) with unit tests for a good file, a bad coordinate, an unordered file and a date-line crossing; verify the tests pass
- [x] 2.4 Write the loader script `scripts/seed-journeys.ts` that resolves the CSV address from the open.canada.ca package record, downloads it (or reads `--file`), checks it with the rules above, and replaces each tag's points; verify two runs give identical counts and a deliberately broken file loads nothing and names the bad row
- [x] 2.5 Load the white shark dataset into the local database and verify the stored shark count and date range match the dataset record's description

## 3. Pages

- [x] 3.1 Add Natural Earth land outlines as a small content file cropped to the area covered, and note its public domain source in the file header; verify the file is tens of kilobytes, not megabytes
- [x] 3.2 Build the journeys map component as server-rendered SVG with a text description, first and last position markers and the honest summary line and wording; verify by rendering it with the local white shark data and checking no request leaves the site
- [x] 3.2a Add the shark list under the map (native radio buttons, "Show all" first, each at least 44px tall) with the CSS that emphasises the picked path and fades the rest; verify by picking each shark, going back to all, and using only the keyboard
- [x] 3.3 Show the map and the DFO credit line on the species profile only when the species has journeys; verify the white shark profile shows it and a species with none is unchanged
- [x] 3.4 Add a data sources section to `/credits` listing each loaded dataset with publisher, species, licence and record link, and hide it when none is loaded; verify both states
- [x] 3.5 Update the README (a Journeys section and the `seed:journeys` command) and `package.json`; verify the command runs as written

## 4. Release

- [x] 4.1 Check the white shark profile and `/credits` at 360px wide: no sideways scrolling, map and text readable, any control at least 44px; verify with the browser script in `C:/tmp/cdp.mjs` or by eye on a phone
- [x] 4.2 Run the same checks as CI (`pnpm format:check`, `typecheck`, `lint`, `test`, `build`); verify all pass
- [x] 4.3 Run the migration and then the journey loader against the production database as separate commands before merging; verify the white shark map and credit on sharkly.ca after the deploy
- [ ] 4.4 Follow-up pull request (not this change): load mako and Greenland the same way and check each profile; verify each map and the credits entry appear (not done here: moved to the roadmap as `journeys-mako-greenland`)
