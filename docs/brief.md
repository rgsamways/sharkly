# Brief: Sharkly and the Deep redesign

_Written 2026-12-15 from `c:\dev\sharkly-design` (`HANDOFF.md`, `BRIEF.md`, `DEEP-V2.md` to `DEEP-V4.md`, `PLAN-neighbours.md`, and each `-notes.md`). Robin has chosen the Deep direction in principle. Nothing below is approved for building until Robin approves the plan. See `docs/workflow.md`._

## What Sharkly is

Sharkly (sharkly.ca) is a public site about sharks for curious children and grown-ups: a database of 50 species, a sourced fact library, a quiz, size and compare tools, journeys maps from real tag data, and a free "Shark of the Month" club where members vote. Robin Samways is the sole developer and owner.

## Why redesign

The live site is safe, friendly and generic: a pale teal page, white rounded cards in a centred column, a grid of photo tiles, teal pill buttons, orange sparkles. Robin wants it to look genuinely different, and wants to use real depth, real maps and real data to explain sharks, not only list them.

## The idea: Deep

The site is a descent. A near-black page, one cold glow colour, big tight type, and **depth that is real**: every species shows its actual depth range, the map sits on a real coastline, and deep time (450 million years) is a scale you can scroll. Decoration never pretends to be data.

## Who it is for

- Children (roughly 8 and up) reading on phones and tablets, often with a grown-up.
- Adults who like to know how we know.
- Canadian readers especially: Atlantic Canada, the Gulf of St. Lawrence and Fisheries and Oceans Canada (DFO) data are central.

## The Sharkly standard (what every page must pass)

1. **True, and sourced.** Every fact, species entry and data set carries a source shown on the page. Where a source is missing, we say so; we never invent one. Medium-confidence claims from a single weak source are dropped, or shown with a plain "medium confidence" marker until an expert has checked them.
2. **Honest about limits.** A chart or map never claims more than its data can show (see "Honest findings" below).
3. **Wonder without scare.** Plain words, short sentences, never babyish. No fear framing; sharks are not called "dangerous" or "safe". Incident statistics are not used.
4. **Open licences only.** Photos: public domain, CC BY or CC BY-SA, credited next to the photo. Data: a licence that allows our use, credited as the licence requires, with no implied endorsement. OCEARCH data needs written permission first.
5. **Easy on a phone.** Works at 360px, 44px tap targets, no sideways scrolling, visible focus, one `h1` per page, text contrast AA, reduced motion respected.
6. **Calm.** No looping animation, tickers, stickers, shine or floating effects. A one-off motion the reader starts is fine.
7. **No account needed to read.** Only the club (votes, account) needs one.
8. **Light to build and run.** Small changes, light tests, a fast CI, and a free or hobby-sized bill until Robin decides otherwise.

## Design rules chosen with Robin

- List layouts (rows, ranked lists, indexed entries, tables, timelines). **No grid of tiles.**
- **Photos only on a shark's own profile page**, with a visible credit. Everywhere else: type, rules, colour, diagrams and original SVG drawings.
- Self-hosted open-licence fonts (Space Grotesk, Geist Mono, both OFL). No outside requests.
- Design tokens named for Tailwind 4 (`--color-*`, `--font-*`, `--text-*`, `--radius-*`, `--spacing`) so they move into `@theme`.

## Honest findings the product must keep (do not "improve" these)

- **St. Lawrence.** 23 of the 31 DFO tagged white sharks have estimated positions in an approximate outline of the Gulf of St. Lawrence, but 22 of those 23 were tagged inside the Gulf (2023 to 2025). One tagged off Cape Cod in 2017 swam in. So the data shows white sharks gather there in late summer and then leave and head south. It **cannot** show how many visit overall. Never write a population number, a percentage of all white sharks, or "every year".
- **"450 million years."** Holds only as "possibly", from tentative scale fossils (about 469 to 453 million years ago). Oldest body fossils are about 436 million years. Molecular clocks say about 450. Wording to use: "more than 430 million years in body fossils, and possibly more than 450 million years in scales." Sharkly's live fact wording needs checking against this.
- **Tag positions are estimates**, not live, can sit on land, and the newest are from December 2025. Depth values are sensor readings, not "exactly where the shark was". DFO does not state the time zone of the depth series.
- **Tag nicknames and colour codes are not published**; sharks are "Shark N". Transmitter ids are used only to match files.
- **ORS (St. Lawrence Shark Observatory)** is independent and volunteer-run: its facts may be used with credit ("as described by ORS"); its images, text and maps may not be copied. Its incident statistics are not used.

## In scope (the Deep programme)

Restyle the existing site in Deep, and add the features designed in the mockup, in this rough order of value: depth strip on species; glossary; dive explorer; ocean zones; journeys timeline and follow-a-shark; Sharks of Canada and currents; evolution timeline; anatomy explorer; how to read a tracker; games and life list; neighbours (food web) and cousins; cages, boats and tags; site search and an Explore hub. Each is one or more OpenSpec changes. Details: `docs/requirements.md` and `docs/roadmap.md`.

## Out of scope

- Payments, shop, revenue (waits for Robin's decision and the Vercel Pro plan).
- Newsletter sending (blocked until `postalAddress` is set).
- OCEARCH live tracking (blocked on permission).
- French (a later decision).
- Stand-alone animal profiles; policy debates (the shark fin law, the Greenland shark cull); incident statistics; any population or "how many" claims; humans and fishing in the food web (conservation stays on its own pages).
- Admin editing screens, member profiles and badges (still on the idea list in `docs/roadmap.md`).

## Decisions waiting for Robin

See "Open questions" in `docs/handoff/latest.md`. The big ones: staging database, the anatomy diagram (keep the original SVG, use a CC BY or CC BY-SA diagram, or commission one), which features go first, and whether and when to contact OCEARCH and ORS.
