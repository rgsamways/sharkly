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

- [ ] **Shark journeys, white shark first** (`shark-journeys`). Merged (pull request #30) and live: the great white shark page shows the DFO credit. Left: tick task 4.3 and archive in its own small pull request. [assumption: the production migration and seed were run before the merge; check the page shows the map.]

## The plan: Deep redesign and new features

Planned in `docs/` the BMAD way (`docs/workflow.md`): `brief.md`, `requirements.md` (R-IDs), `architecture.md`, `ux-patterns.md`, decision records, and research notes in `docs/content-notes/`. The mockup and researched data are in `c:\dev\sharkly-design` (outside git). **The order below is provisional until Robin approves the plan.** `/plan-next` takes the first unticked item. One OpenSpec change each; slugs are in brackets; requirement IDs say what each one must meet.

### Phase 0: housekeeping and setup

- [ ] BMAD workflow, commands, staging decision (pull request #31, open).
- [ ] Planning documents (this pull request): not an OpenSpec change.
- [ ] Archive `shark-journeys` (its own small pull request), then `readme-and-dns-notes`: commit or delete `docs/sharkly.ca.zone`.
- [ ] Staging set up (`staging-setup`): Vercel settings and a staging database or content-only staging (decision 0002). Needs Robin's go-ahead. Staging is never indexed (R-11).
- [ ] Next.js security upgrade (`next-security-upgrade`): 16.4.3 prints a known-vulnerability notice. [decision: Robin]

### Phase 1: quick, visible wins on the current look

- [ ] Journeys guide (`journeys-guide`, R-37). Proposal already drafted in `openspec/changes/journeys-guide/`; needs Robin's approval.
- [ ] About page and credits update (`about-and-credits`, R-22, R-23). Small, text only.

### Phase 2: Deep foundation (lands before features, tested on staging)

- [ ] Deep theme (`deep-theme`, R-13 to R-16, R-06, R-07): tokens in `@theme`, fonts, header, footer, sunlight glow, progress line, applied to every existing page (R-25 to R-36). Includes the contrast and 360px checks. [decision: Robin] light "Shallows" variant or dark only.
- [ ] Depth strip (`depth-strip`, R-17, R-18): the component on profiles, all the sharks, vote and compare; add zone-name sources.
- [ ] Three-way compare (`compare-three`, R-33). Small.

### Phase 3: content features, one change each (Robin reads each content file first, R-82)

- [ ] Glossary (`glossary`, R-21). First, because other pages link to it.
- [ ] Ocean zones (`ocean-zones`, R-43), then dive (`dive-explorer`, R-42).
- [ ] Journeys timeline (`journeys-timeline`, R-40). Reads the existing journeys table; carries the St. Lawrence caveat.
- [ ] Follow a shark (`follow-a-shark`, R-41). Needs a new additive table for depth series: migration first, then seed, separate commands.
- [ ] Sharks of Canada (`sharks-of-canada`, R-45), then currents (`currents`, R-44).
- [ ] 450 million years (`evolution`, R-46), then other lineages (`evolution-lineages`, R-47).
- [ ] How to read a tracker (`tracker-explainer`, R-50).
- [ ] Anatomy explorer and how sharks work (`anatomy`, R-48, R-49). [decision: Robin] diagram first.
- [ ] Who eats whom (`food-web`, R-51), then cousins (`cousins`, R-52) and the profile strips (`profile-neighbours`, R-56).
- [ ] Cages, boats and tags (`cages-and-tags`, R-53). Ask DFO about cage diving rules first.
- [ ] Games and life list (`games`, R-54, R-55).
- [ ] Site search and Explore hub (`search-and-explore`, R-19, R-20). Last, so it indexes everything.
- [ ] Mako and Greenland journeys (`journeys-mako-greenland`, R-39).

### Always, around the changes

- [ ] Robin reads the privacy and terms drafts and the medium-confidence facts in `content/facts.ts`. Check Sharkly's live fact wording on "450 million years" against R-10 and the brief. [decision: Robin]
- [ ] Content decisions to settle before the content changes: the anatomy diagram, contacting OCEARCH (permission needed) and ORS (credit and review of the St. Lawrence pages), and the DFO cage-diving question.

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
