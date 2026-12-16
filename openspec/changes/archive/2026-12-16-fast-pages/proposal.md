## Why

Most pages show an empty block for a moment before their content appears. Measured on the live site on 2026-12-15: the header arrives in about 0.2 to 0.3 seconds, and the middle of the page arrives 0.15 to 0.45 seconds later (a shark's profile is complete after 0.70 seconds). The cause is that the middle of these pages is built fresh for every visitor (`await connection()` inside a `Suspense` boundary), even though it comes from content that changes a few times a month. The database reads are already cached, but on Vercel's serverless hosting a request-time cache usually does not survive from one visit to the next, so it does not help.

The Deep look made this easier to see: the old pulsing placeholder hid the wait, and the new plain one shows it. A waiting block is the wrong fix; having the page arrive whole is the right one.

## What Changes

- Species, facts and Shark of the Month months are read from the content files in the repository (`content/species.ts`, `content/facts.ts`), where they are already written and reviewed, instead of from the database copy. No database is needed to show them, so the pages can be built ahead of time and served whole.
- The pages that only show that content are built at deploy time and refreshed about once an hour: home, a shark's profile (all 50), Shark of the Month, its archive, and the quiz result pages. The fact of the day and the new month still change by themselves within the hour, with no redeploy (this keeps the existing Shark of the Month rule).
- The sharks list, facts and compare pages stay filtered by the address (`?habitat=...`), so they still run on request, but no longer wait for a database. The heading, the filter form and the page frame are in the first response; only the results list is the short, cheap part. Their remaining wait is measured; if it is still visible, client-side filtering is a possible follow-up (a separate change).
- Journeys maps (a few species) keep reading the database, in their own small section below the fold. Vote and account stay per-visitor, with a quiet placeholder (`PageLoading`, from the unpushed `quiet-loading-placeholder` branch, which this change carries).
- Adding or editing a shark or fact now goes live with the next deploy (merge to `main`) instead of a separate production data step (`seed:content`). The database copy and the seed script stay, because journeys and votes still point at species rows.
- Page times are measured before and after on the five key pages, with a simple script that is kept outside the test suite.

**Safety locks touched:** none. Indexing, the newsletter block and the no-payments rule are not changed. No new paid service is needed (no Redis, no Vercel cache add-on).

**Robin to decide:** (1) approve moving content reads to the files (content goes live on deploy, not by `seed:content`); (2) whether the filter pages may keep a short wait for now.

## Capabilities

### New Capabilities

- `page-speed`: public content pages arrive complete in their first response; how fresh they must stay; and how content changes reach the site.

### Modified Capabilities

None. The existing rule that a new month's shark appears within one hour without redeploying is kept as it is (see `shark-of-the-month`).

## Impact

- Code: `lib/species.ts`, `lib/facts.ts` (reads switch to content files, plus a small in-memory filter), `lib/journeys-read.ts` (find the species by slug), the pages under `app/(site)/` that call `await connection()`, `components/page-loading.tsx`.
- Docs: `README.md` and `docs/workflow.md` (how content goes live), the roadmap.
- Data: no migration and no production data step. The database copy is untouched.
- Risk: a build now needs no database for these pages, which also removes a reason for CI to need one. A wrong month or fact-of-the-day after midnight is the thing to test.
