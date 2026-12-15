# Roadmap

The order of work. Each item becomes one OpenSpec change. Tick it when the change is archived. Add items only with Robin's OK.

Change names are the slug in brackets. "Idea" items come from Robin's earlier notes or this planning; none has been proposed yet.

## Built and archived

- [x] Accounts and club sign-up: join, sign-in, reset (`accounts-and-club-signup`)
- [x] Species catalog and Shark of the Month (`species-and-shark-of-the-month`)
- [x] Fact library, fact of the day (`fact-library`)
- [x] "Which shark are you?" quiz (`shark-quiz`)
- [x] Species photos with credits and `/credits` (`species-photos`)
- [x] IUCN status check for all species (pull request #10, not an OpenSpec change; re-run with `check:iucn`)
- [x] Member voting for a future Shark of the Month (`member-voting`)
- [x] Share previews and site icon (`share-previews`)
- [x] Privacy and terms pages (`legal-pages`)
- [x] Size lineup and two-shark compare (`compare-and-sizes`)
- [x] Subtle sparkle flair (`sparkle-flair`)
- [x] Sitemap and indexing, indexing switched on (`sitemap-and-indexing`)
- [x] 50 species (`more-sharks`)
- [x] Header, footer, scrollbars and focus polish (`nav-footer-polish`)
- [x] Members delete their own account (`delete-account`)
- [x] 26 more sourced facts (`more-facts`)
- [x] Whole-fish photos for kitefin and spined pygmy; the hello@sharkly.ca contact address (small pull requests, no change)

## In progress

- [ ] **Shark journeys, white shark first.** A map of tagged white shark routes on the species page, from Fisheries and Oceans Canada open data (`shark-journeys`). Built, tested locally and in pull request #30 (CI green); not live until the production migration and data load, then the merge. See `openspec/changes/shark-journeys/`.

## Next, in the order I'd suggest

- [ ] Mako and Greenland shark journeys, same method, after white shark ships (`journeys-mako-greenland`). Mako data 2011 to 2013 and Greenland 2006 to 2009 are finished datasets; not yet read for date-line crossings or file layout.
- [ ] Housekeeping: update the README "Before going public" list (contact email and indexing are done), and commit or delete `docs/sharkly.ca.zone` (`readme-and-dns-notes`). Small; may not need a full change.
- [ ] Read-through of content: the privacy and terms drafts, and the medium-confidence facts in `content/facts.ts`. Robin's job, not a build. [decision: Robin]

## Ideas, not yet proposed

These were left unbuilt in October. Each needs Robin's go-ahead and, for new screens, a mockup first.

- [ ] Admin screens to edit species, facts and Shark of the Month without a pull request (`admin-content-editing`). There are no admin pages yet; roles and the audit log exist.
- [ ] Newsletter sending (`newsletter-send`). Blocked until `postalAddress` is set in `content/site.ts`; the unsubscribe and cron-auth pieces already exist, the send route does not.
- [ ] Member profiles and badges (`profiles-and-badges`).
- [ ] Real artwork in place of the placeholder silhouettes (`artwork`). [unknown] who makes it.
- [ ] OCEARCH live tracking (`ocearch-live-tracking`). **Blocked on permission** from OCEARCH and each lead scientist; no API found. See the handoff.
- [ ] Revenue (`revenue`). Needs Vercel Pro first; port the Stripe setup from `C:\dev\monkeyback`; privacy and terms must be updated when it lands. [decision: Robin]

## Housekeeping that isn't a change

- Run `pnpm --filter @sharkly/web check:iucn` now and then; species get reassessed.
- Update `docs/handoff/latest.md` at the end of each session.
