## Context

The pages that wait are `/` (three parts), `/sharks`, `/sharks/[slug]`, `/facts`, `/shark-of-the-month`, its archive, `/vote`, and `/delete-account` (this last one is per-visitor and stays). Each of the content ones does `await connection()` inside `Suspense`, then reads the database through functions marked `use cache` with `cacheLife("hours")`.

What the Next.js docs in `node_modules/next/dist/docs/` say (read 2026-12-15, Next 16.5.2):

- Request-time `use cache` entries are held in memory. On serverless hosting, "each request can be a different instance", so they usually do not survive from one visit to the next. That is why the existing cached reads do not remove the wait.
- Values computed while the site is built are kept and reused by later visits. A route whose content is available at build time becomes part of the static shell, served at once. A `cacheLife` of hours is long enough to keep inside the shell and revalidates in the background (the docs name a threshold below which it becomes a request-time hole; hours is well above it).
- `use cache` functions cannot read `searchParams`, `cookies()` or `headers()`; read those outside and pass them in as arguments.
- `generateStaticParams` lists the profile addresses to build ahead; the build output already lists all 50.
- `use cache: remote` would store output across instances but needs a platform cache handler and brings platform fees. Not used (no new paid services).

Why the reads cannot simply move to build time as they are: the code is written so the build never touches the database, and CI builds against a throwaway database with no content. Production build env is not changed by this proposal.

The content is already in the repository: `content/species.ts` (species and `featuredMonths`), `content/facts.ts`, `content/species-images.ts`. The seed script copies them into the database and checks them first (sources, licences, slugs). So the database copy adds a wait and a second step but no information the pages need, except the species `id` that journeys and votes point at.

## Goals / Non-Goals

**Goals:**

- The content pages arrive whole, with nothing filling in afterwards.
- No new service, no new cost, no database migration, no production data step.
- The one-hour freshness rule for the new month's shark stays.
- Times measured before and after on five pages.

**Non-Goals:**

- Client-side filtering for the sharks list, facts and compare (only if the measured wait is still visible; a separate change).
- Making the signed-in pages (vote, account) instant; they keep a quiet placeholder.
- Changing the look, the wording or any content.

## Decisions

- **Read species, facts and featured months from the content files.** Replace the database reads in `lib/species.ts` and `lib/facts.ts` with functions over the imported arrays: `listSpecies(filters)` filters in memory (50 entries; same rules as the SQL today: name search, habitat, size band, status, sorted by common name), `getSpeciesBySlug`, `countSpecies`, the featured-month lookups, `listFacts`, `countFactsByTopic`, `getFactOfTheDay`. Keep the function names and return shapes so pages change little. The `Species` type becomes the content entry type plus what pages need. Alternative considered: read the database at build time. Rejected: CI and local builds would need a populated database, and it keeps a second copy to maintain.
- **Time-dependent parts stay hourly.** "This month's shark" and "fact of the day" are computed inside a `use cache` function with `cacheLife("hours")` so the built page is refreshed in the background about once an hour, as now. A month or day change shows within the hour (the existing rule). This is the one place that needs a careful test around midnight and month end.
- **Profiles are built ahead.** `generateStaticParams` returns every slug; `params` is read inside the page as the docs show. An unknown slug still gives the not-found page.
- **Journeys section keeps the database.** Only species with a data set (one today: the great white) show a map. Its read finds the species by slug (a join, instead of the species `id` it gets today), sits in its own `Suspense` below the fold with the quiet placeholder, and the rest of the profile does not wait for it.
- **Filter pages (`/sharks`, `/facts`, `/compare`) read `searchParams` in a small boundary.** Everything that does not depend on the address (heading, intro, the filter form, topic list) is outside it. With data in memory, the dynamic part is only a function call and a render. Expected remaining wait: the cost of one serverless invocation. If measured to still be visible, a follow-up change moves filtering to the browser (a prerendered full list, filtered with a little script, falling back to the form when scripts are off).
- **`PageLoading` is kept for vote and account.** It draws nothing and holds the height (carried over from the `quiet-loading-placeholder` branch).
- **Seed stays.** `seed:content` still loads species, facts and months into the database, because journeys and votes reference species rows. Pages no longer depend on it having run. The README line "run seed:content after changing content" changes to "merge to `main`; run the seed only when a species is added so journeys and votes can point at it".
- **Measuring.** A script outside the repository times first byte and whole page for the five pages, several runs each, on the live site; the same numbers are taken locally against `next start`. Before-numbers (2026-12-15, live): sharks 0.20 s / 0.43 s, profile 0.28 s / 0.70 s, facts 0.22 s / 0.46 s, Shark of the Month 0.29 s / 0.41 s, compare 0.28 s / 0.45 s. A second check fetches a profile's HTML and confirms the shark's name and summary are in it.

## Risks / Trade-offs

- **Content now goes live on deploy, not by a data step.** Simpler, but there is no way to correct a fact on production without a merge. That is how it is written and reviewed today, so no loss. Admin editing is not a built feature.
- **Two copies can differ** (content files vs the database) for the journeys join. Mitigation: journeys read by slug; the seed check remains; a species missing from the database just shows no journeys map.
- **Hourly refresh in the background means the first visitor after the hour can see the old shark once.** Accepted; same as the existing "within one hour" rule.
- **Build time grows slightly** (50 profile pages), well under the CI limit.
- **Search engines:** pages become faster and their text is in the first response; the sitemap, robots and indexing lock are not touched.

## Migration Plan

1. Build on a branch, time the pages locally with `next start`, then push for a pull request (Robin's go-ahead).
2. Merge to `main`. No migration and no production data step. Vercel deploys.
3. Time the five live pages and read the profile HTML; write the before and after numbers into this change's notes.
4. Rollback: revert the merge; the database copy was never changed.

## Open Questions

- Accept a short wait on the sharks list, facts and compare for now, and decide on client-side filtering after the numbers? (Recommended: yes.)
- [decision: Robin] Content going live on deploy rather than by `seed:content`. (Recommended: yes.)

## Build notes

- **Live before (median of 5, 2026-12-15, first byte / whole page, seconds):** home 0.21 / 0.41, sharks 0.22 / 0.54, great white profile 0.20 / 0.50, facts 0.23 / 0.55, Shark of the Month 0.15 / 0.28, compare 0.16 / 0.33. The gap between the two is the empty block.
- **Local, built site on this machine (`next start`, local database, no network), before and after:** the gap is 0.03 to 0.05 s both before and after, because a local database answers instantly. These numbers only show nothing got slower; the real before and after is the live one (task 5.2).
- **What the build now does:** `next build` passes with `DATABASE_URL` unset. Home, Shark of the Month and its archive show `1h` revalidate and `1d` expire in the build table. All 50 profiles are built ahead. Unit tests cover the in-memory filters, the month lookup and the fact of the day (107 tests pass).
- **Date-dependent read had to be cached too.** The home page's vote card read `new Date()` while the page was being built, which Next refuses; it now goes through `getOpenRound()` (`lib/open-round.ts`, cached for an hour).
- **Filter pages:** the loading fallback is the unfiltered page (right for the usual visit with no filter), so there is no empty block; a visitor who opens a filtered address may see the full list for a moment before it narrows. Compare shows its empty chooser the same way.
- **Unknown shark address:** with Cache Components a not-found found while serving a request sends status 200 with a `noindex` tag (documented). The old build did the same when run locally, and the live site answered 404, so this is probably how the host differs; to be checked on the live site after the merge (task 5.2). If it answers 200 there, add a check before the page starts.
- **Local production start needs `RESEND_API_KEY` set** (the app refuses to run in production mode without it); a dummy value is enough for local checks.
- **Vote page (follow-up, same day):** first version kept `/vote` fully per-visitor with a placeholder, and Robin said it was the page where he saw the wait most. It now shows the heading and candidates from the built page (the round comes from `getOpenRound()`, cached hourly); only the vote buttons, the counts (after voting) and the join invitation come after, in a small boundary whose fallback is the same candidate list. The join invitation moved from above the list to below it so nothing above the candidates shifts.

## Result (live, 2026-12-15, after the merge of PR #37)

- Measured with `stream.mjs` (kept outside the repo): the page's own heading and text arrive in the first chunk, at 0.06 to 0.08 s, on all six pages (home, sharks, a profile, facts, Shark of the Month, compare). The response then ends 0.1 to 0.2 s later; what follows is hidden page data for the browser's scripts and, on the great white, the journeys map (about 0.1 s after the first chunk). Nothing visible waits.
- `curl` whole-page times did not change (for example profile 0.50 s before, 0.50 s after) because they include that hidden tail. They were the wrong measure of the empty block; the spec now says what matters (content in the first chunk). Before this change the content arrived at roughly the whole-page time (0.3 to 0.55 s), i.e. 0.3 to 0.45 s after the frame.
- An unknown shark address still answers 404 on the live site. `robots.txt` still allows indexing.
- Known leftover: a signed-in visitor sees the header's account button appear a moment after the rest (the header reads the sign-in state per visit). Not part of this change.
