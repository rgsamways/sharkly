## Why

Sharkly says a lot about what sharks are, but nothing about where they go. Fisheries and Oceans Canada (DFO) publishes real satellite-tag tracks for white, mako and Greenland sharks under the Open Government Licence - Canada, which allows reuse with attribution. A "journeys" map on those species' pages would be the most memorable thing on the site, and it can be built from open data we are clearly allowed to use, with no permission needed first.

## What Changes

- Add a **journeys map** to the profile pages of three species: great white shark, shortfin mako and Greenland shark. It draws each tagged shark's estimated path, with the first and last position marked, and a short line saying how many sharks, over what dates, and how long each was tracked.
- Load the tracks with a **seed script** that reads DFO's published location-estimate files, in the same way `seed:content` loads species and facts. The data is stored in our own database, and the website never calls DFO.
- Say plainly on the page that these are **past journeys**, estimated from tag data, and not live positions. The white shark set is still being added to by DFO, so the page shows the date of the most recent position loaded.
- Credit DFO under the map and on `/credits`, with the Open Government Licence - Canada attribution line and a link to each dataset record.
- Start with the **white shark** set (2016 to present). The mako (2011 to 2013) and Greenland (2006 to 2009) sets are finished datasets and follow the same way once the first works.
- Show nothing for species with no journey data, so every other profile is unchanged.

Not in this change: live tracking of any kind (OCEARCH is a separate follow-up that needs their permission first), the blue, basking and porbeagle datasets, DFO's depth and temperature series, the white shark sightings and dart-tag datasets, animation or time sliders, and member features such as favourites.

No part of this change is **BREAKING**.

## Capabilities

### New Capabilities

- `shark-journeys`: the journeys map on species pages, the stored tag tracks, the loading script, and the data credit.

### Modified Capabilities

- `species-photos`: the `/credits` page lists the journey data sources as well as the photos.
- `site-chrome`: the footer link is renamed from "Photo credits" to "Credits", since the page now covers data as well as photos.

## Impact

- **Code:** a map component for species profiles, a content file naming the datasets (record link, species, licence, attribution), a seed script that fetches and validates the files, a section on `/credits`, README notes.
- **Database:** one new table for journey points (or a track per shark), and one migration, applied to production before the merge. Additive only.
- **External:** DFO's open data is read only when we run the seed script, never by visitors. The map itself is drawn without a third-party map service (see design), so no new requests leave the site.
- **Data volume:** the white shark files hold 31 tags and about 17,000 positions, all stored; the map draws about one position a day so the page stays light.
- **Safety locks touched:** none loosened. Search indexing is already on, so the new map text and credits are public and indexable. The privacy page does not need changing because visitors send nothing new.
- **Robin to decide or provide:**
  - Whether the map is a simple drawn SVG (recommended) or an interactive map with zoom (heavier, more to maintain). See design.
  - Confirm the licence wording on the Open Government Licence - Canada page, and the exact attribution line to use. The licence field on each record reads "Open Government Licence - Canada" and no further restrictions are stated, but the full licence text has not been read for this proposal.
  - Assumed, not yet confirmed: this change ships white shark alone, and mako and Greenland follow in a later pull request.
  - Decided 2026-12-15 after a mockup: a drawn SVG map where all paths sit together in one quiet colour and a visitor taps a shark's name to highlight it.
- **Confirmed from the data (2026-12-15):** positions carry no error range, the newest white shark position is from December 2025, and the files are a zip of one CSV per tag. See design.md.
- **Later, separate:** OCEARCH live tracking needs written permission from OCEARCH and each lead scientist; their data-sharing page prohibits use without it. A request should be sent regardless of this change.
