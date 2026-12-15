# Handoff — latest

**Date:** 2026-12-15

## Done

- The live site (sharkly.ca) has: 50 species, a fact library with fact of the day, the "Which shark are you?" quiz, size lineup and compare, Shark of the Month, member accounts, member voting, share previews, privacy and terms pages, sitemap, delete-my-account, and credited Wikimedia photos. All archived with specs synced (see `docs/roadmap.md`).
- Checked live today: search indexing is **on** (robots allows crawling, sitemap lists 71 pages). DNS is at **Cloudflare**, and mail to `hello@sharkly.ca` routes through Cloudflare Email Routing. `contactEmail` is set in `content/site.ts`.
- Added today: this `CLAUDE.md`, the handoff and the roadmap, copied across from the lighter parts of the Porchpost setup. No heavier planning documents.
- OpenSpec change `shark-journeys` proposed, with specs, design and tasks. It adds a map of tagged shark journeys to species pages, using Fisheries and Oceans Canada open data. Tasks 1.1 to 1.3 are done (data and licence read, map style approved).

## Current state

- Branch `shark-journeys` (not pushed). Nothing committed yet. Uncommitted: `openspec/changes/shark-journeys/`, the three files above, and `docs/sharkly.ca.zone` (the Cloudflare import file, untracked since October).
- `main` is at `47d614c`. No other open changes.
- Scratch data outside the repo: `C:\tmp\journeys-data\white\` (the white shark files) and `C:\tmp\journeys-mock-out\index.html` (the approved map mockup). Mockup scripts are in `C:\tmp\journeys-mock-script\`.
- What the data showed (details in the change's `design.md`): 31 tags and about 17,000 positions; newest position is 25 December 2025; no error range; files are a zip of one CSV per tag; the tag's PTT number is the key, not its name; dates read like `16-Aug-2025 14:55:00`.
- Licence: Open Government Licence - Canada. Credit line: "Contains information licensed under the Open Government Licence – Canada", name DFO, link the record and the licence, no DFO logo, no implied endorsement.

## Next step

Continue `/opsx:apply shark-journeys` from task 2.1 (the `shark_journeys` table). Release steps (4.3, production migration and load) need Robin's go-ahead.

## Open questions for Robin

- Does `shark-journeys` ship white shark only, with mako and Greenland in a follow-up? (Assumed yes.)
- **OCEARCH live tracking:** no API was found, they run on Mapotic, and their data-sharing page forbids use without permission from OCEARCH and the lead scientist. Robin may email tracker@ocearch.org (offered to draft it, not sent). Also unread: their "Data Policy" link on the tracker.
- Commit or delete `docs/sharkly.ca.zone`? DNS has moved to Cloudflare, so it's now a record of what was imported.
- README's "Before going public" list is stale (contact email and indexing are done). Update it.
- Still unread by Robin: the privacy and terms drafts, and the facts marked medium confidence in `content/facts.ts`.
- Hosting is the Vercel hobby plan (non-commercial). Needs Pro before any revenue.

## Lessons

- **Claude Code deleted conversation transcripts after 30 days by default.** Sharkly and Monkeyback sessions from October were gone by December. On 2026-12-15 `cleanupPeriodDays` was set to 36500 in `~/.claude/settings.json`, so sessions are kept from now on. This handoff, the memory notes, git and the OpenSpec archive are what survived.
- Notes go stale. The status note (2026-11-10) and the old memory both said indexing was off and DNS was at Vercel; the live site said otherwise. Check before trusting.
- Memory notes for this project exist in two folders: `~/.claude/projects/c-dev-sharkly` (old) and `c--dev-sharkly` (current). The current one is the one in use. Two entries in it (hosting, progress) were still out of date at the time of writing.
- A search tool can't browse Movebank or OCEARCH. Public data portals' own APIs (open.canada.ca's package API) work well with `curl`.
