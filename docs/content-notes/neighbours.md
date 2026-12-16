# R6 notes: who eats whom (`neighbours.js`)

Researched 2026-12-15. Contents: `window.NEIGHBOURS` (64 relations, 12 headline sharks) and `window.NEIGHBOUR_ANIMALS` (39 distinct neighbours, each with a one-line sourced description). Confidence: 39 high, 25 medium. Every row has a `caveat` (blank only where sources are clear). Six rows carry an extra field `thread: "gulf"` marking the Gulf of St. Lawrence thread (white shark and grey seals, white shark and porpoises, Greenland shark in the St. Lawrence estuary, Greenland shark and seals, basking shark zooplankton, porbeagle fall groundfish). Builders may ignore the field.

Per shark: great white 7, whale 7, Greenland 9, basking 4, hammerhead 6, tiger 5, blue 8, mako 5, porbeagle 4, thresher 4, goblin 4, dwarf lanternshark 1. All 12 slugs exist in `sharks.js` (hammerhead = `scalloped-hammerhead`). The target of about 5 each was not reached for basking, porbeagle, thresher, goblin and dwarf lanternshark; I dropped what I could not source rather than pad.

Relations used: `eats`, `eaten-by`, `travels-with`, `shares-food-with`. No `shelters-near` row had a source I read. Region values: global, Atlantic Canada, Gulf of St. Lawrence, St. Lawrence Estuary, Arctic and North Atlantic, Shark Bay Australia, western Central Atlantic. Neighbour `group` values: mammal, fish, shark, reptile, bird, invertebrate, plankton, mixed.

## Sources opened and read

- Government of Canada: COSEWIC 2021 white shark (Atlantic), COSEWIC 2025 Greenland shark, COSEWIC 2009 basking shark (Atlantic), COSEWIC 2014 porbeagle, DFO 2025 white shark recovery strategy; DFO species profiles for Greenland shark, basking shark, blue shark, grey seal. (The first 100,000 characters of each long COSEWIC page were read; the last part of the white shark, Greenland shark, porbeagle and basking shark reports was not.)
- ORS (https://geerg.ca/white-shark, page marked "last updated 01.07.2023"), credited as "as described by ORS". Nothing copied.
- FishBase species summaries (12 sharks plus cod, herring, mackerel, swordfish, Greenland halibut, bluefish, Atlantic blue marlin).
- Florida Museum species profiles (white, whale, basking, scalloped hammerhead, tiger, blue, shortfin mako, goblin, common thresher, porbeagle, sharksucker).
- NOAA Fisheries: Atlantic shortfin mako, killer whale, green turtle, harbor porpoise, sperm whale.
- Shark Bay Ecosystem Research Project (Florida International University): tiger sharks and dugongs pages.
- Sharks4Kids, dwarf lantern shark page (weakest source used; see below).

## Could not confirm / dropped

- **Dwarf lanternshark:** FishBase has no diet data (its trophic level is estimated from relatives), the Smithsonian page returned 403, and Sharkly's own `sharks.js` says diet is unstudied. The single row (eats shrimp and small fish) rests on Sharks4Kids and is marked medium with a strong caveat. Sharkly may prefer to show "not yet studied" instead. No predators found. The idea that lanternsharks use their glow to attract prey is a hypothesis; not used.
- **ORS 2025 advisory PDF** (white shark presence in the Gulf, Aug 2025): the PDF would not read as text, so nothing from it is used. ORS's text refers to "seals" in general, not grey seals by name.
- **Brodie and Beck 1983** (shark predation on grey seals in eastern Canada): seen only as a citation in COSEWIC and in search results; not opened, not cited as a source.
- **Nature Scientific Reports 2019 orca/white shark paper** (Farallon Islands) and the Pubmed whale shark feeding paper (Yucatan, 2010): both blocked or unreadable; not cited. Orca-eats-white-shark rests on COSEWIC, ORS and the Florida Museum.
- **NOAA Fisheries** pages for white shark and whale shark gave 404; used the Florida Museum and FishBase instead. The NOAA 2022 mako status review (bluefish about 93 percent of Northwest Atlantic diet, per a search summary) was not opened, so no percentage is given and the bluefish row is medium.
- Not found in any source I opened: a Gulf-specific diet study for basking sharks (the Gulf row is inferred from general feeding, marked medium); named Gulf prey for porbeagle; any source naming predators of porbeagles, goblin sharks, Greenland sharks (only a "potential" sperm whale link) or adult basking sharks.
- Remoras with whale and basking sharks: one profile each; marked medium.

## Disagreements and cautions

- **Who eats white sharks:** ORS says orcas are the only confirmed natural predator; COSEWIC calls orcas a rare predator (one California attack, at least two in South Africa); the DFO 2025 strategy names no natural predators. Row kept as high with the rarity stated. Florida Museum's suggestion that orcas target the liver is not used as a fact.
- **Grey seals:** COSEWIC and DFO say white sharks "may" forage on or "probably" hunt grey seals and have been "implicated" in attacks; the evidence is from where sharks occur, not from stomach contents. Marked medium. Do not write "white sharks eat grey seals" as a flat statement; say "are thought to".
- **Greenland shark and seals:** COSEWIC says live capture has never been directly observed, and that wounds once blamed on Greenland sharks at Sable Island are now attributed to adult male grey seals. Marked medium with the caveat.
- **Basking shark predators:** COSEWIC says adults have no known predators and white sharks or orcas "might" kill them but no kills are documented; Florida Museum says white sharks have been reported scavenging dead basking sharks. Only the scavenging link is included (medium).
- **Mako diet:** NOAA profile pages stress swordfish and tuna; NOAA science documents (per search summary) stress bluefish in the Atlantic and squid and saury in the Pacific. Both are shown and the caveat is on the row.
- Porbeagle: Florida Museum names orcas and white sharks as possible predators with "no records of predation"; not included.
- The white shark 1983 PEI capture length differs inside COSEWIC (5.6 m vs 5.2 m); no length is used.

## Not used as relations (the brief's relation list has no slot)

- Parasites and cleaning: sea lamprey on Greenland and basking sharks (FishBase), the copepod Ommatokoita elongata on Greenland shark eyes (COSEWIC: on over 90 percent of sharks in the eastern Canadian Arctic and Greenland, under 10 percent in the St. Lawrence Estuary and Northwest Atlantic), cleaner wrasses at hammerhead cleaning stations (Florida Museum), blue shark copepods. A new relation such as `lives-on` or `cleaned-by` could carry these if Robin wants them; I did not invent one.
- Cookiecutter shark bites on basking sharks (Florida Museum): shark-on-shark, left out.

## Wording cautions for builders

- No counts or population numbers are present; keep it that way. Use "is thought to" for every medium row. Do not call any shark dangerous or safe.
- `NEIGHBOUR_ANIMALS.plain` lines are deliberately modest: where I had no page about the animal itself, the line says what the sourced shark link says (for example "recorded eating them").
- Humans and fishing are not included as neighbours, as planned.

## Expert double-check

A marine mammal or shark biologist should confirm the grey seal and Gulf of St. Lawrence wording, and the dwarf lanternshark row. Group names such as "bony fishes" are broad; the latin column holds higher-level names (family or order) where a row is a group.
