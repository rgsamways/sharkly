# Journeys data: what it is and what it can honestly say

File: `journeys.js` (`window.JOURNEYS`), made from Fisheries and Oceans Canada's "Pelagic Shark Satellite Tag data - White Shark" (location estimates, GPE3), Open Government Licence - Canada. Record: https://open.canada.ca/data/en/dataset/d6944567-65f1-429d-8055-1102354967aa . Credit line: "Tracking data: Fisheries and Oceans Canada. Contains information licensed under the Open Government Licence – Canada."

Structure: `{ epoch:'2000-01-01', gulfOutline:[[lon,lat],...], stats:{...}, tags:[{ id:'Shark 1', n, start, end, inGulf, firstInGulf, pts:[[daysSince2000 (to 0.01 day), lat, lon], ...] }] }`. 31 tags, 17,075 positions, 2016-10-17 to 2025-12-25.

## What the data says (computed 2026-12-15)

- Positions are **model estimates**: one at 00:00 and one at 12:00 each day, plus extra rows at irregular times (the raw file for Shark 17 has 1,866 rows over 360 days; times are kept to 0.01 day, about 15 minutes), and can be well off the real path (they can fall on land). Not live. Latest position is December 2025.
- The record says tags were put on in Canada and the United States (Cape Cod, South Carolina), "typically in summer", sharks of 259 to 459 cm total length estimated, tags attached for 48 to 377 days.
- **23 of 31 tags have estimated positions inside an approximate outline of the Gulf of St. Lawrence** (`gulfOutline`, drawn by us, not an official boundary).
- **But 22 of those 23 were tagged inside the Gulf** (first position near 47.3 N, 62.2 W and 47.85 N, 61.4 W, which is near the Magdalen Islands and Cape Breton). Only **1** (Shark 4, tagged off Cape Cod in 2017) was tagged outside and later entered the Gulf. 8 tags began outside the Gulf and never entered it.
- Tag starting places in 5 rough clusters: about 42 N 68 W (6 tags, Cape Cod area), 44 N 64 W (2, Nova Scotia area), 32 N 80 W (1, South Carolina area), 48 N 64 W (7) and 48 N 60 W (15) (Gulf of St. Lawrence area).
- So the honest headline is NOT "most white sharks visit the Gulf of St. Lawrence". It is: **white sharks gather in the southern Gulf of St. Lawrence in late summer and early autumn (22 sharks were tagged there in the summers of 2023, 2024 and 2025 alone), and the tagged ones then head out of the Gulf and south**; one shark tagged at Cape Cod swam into the Gulf. How many white sharks visit overall cannot be learned from these tags, because tagging happened where the scientists went.
- Never write a population number, a "percent of all white sharks", or "every year" from this data.

## Added 2026-12-15: depth and temperature series, per-shark summaries

- `journeys.js` tags now also carry: `ptt` (Argos transmitter id, used only to match files; do not display), `daysOfData`, `taggedAt [lat,lon]`, `farthestFromTaggingKm` (straight-line, rounded to 10 km, from estimated positions, so it is approximate), `farthestAt`, `southMostLat`, `northMostLat`.
- `depth.js` (`window.DEPTH`): `meta` (29 sharks have depth series; 261,230 readings; deepest reading 1,756 m, Shark 16) and `bySharkId["Shark N"] = { readings, maxDepthM, meanDepthM, tempMinC, tempMaxC, days:[[dayIndex since 2000-01-01, minM, meanM, maxM, meanTempC|null]], hourly:[24 mean depths by hour of day as published] }`. Source: DFO "White Shark depth and temperature from series files" (CSV), same record and licence. Depth in metres, temperature in degrees C, one reading every ~10 minutes in the raw files; DFO's data dictionary does **not** state the time zone of the series, so label hour-of-day charts "time as published" and do not say "local time". Depth readings are sensor values with error bands; say "readings", not "the shark was exactly at".
- Tags in the source carry researchers' nicknames and colour codes. Do not publish them: keep "Shark N".
- Other open DFO shark tracking data sets exist (same licence): mako, Greenland, blue, porbeagle, basking, spiny dogfish, plus "White Shark sightings in Atlantic Canada (1873 to 2022)" and a recreational tournament landings and dart tag database.
