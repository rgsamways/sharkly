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
- **Journeys section keeps the database.** Only species with a data set (two data sets today) show a map. Its read finds the species by slug (a join, instead of the species `id` it gets today), sits in its own `Suspense` below the fold with the quiet placeholder, and the rest of the profile does not wait for it.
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
