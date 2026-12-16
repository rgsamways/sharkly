## 1. Before

- [x] 1.1 Read `apps/web/node_modules/next/dist/docs/` on `use cache`, `cacheLife`, `generateStaticParams` and `cacheComponents` once more against the real build output; note anything that differs from `design.md`
- [x] 1.2 Write the timing script in `C:\tmp\fast-pages\` (first byte and whole page, five runs each, for `/sharks`, `/sharks/great-white-shark`, `/facts`, `/shark-of-the-month`, `/compare`, and `/`); save the live "before" numbers; verify they match the 2026-12-15 figures in `design.md` within noise

## 2. Content reads from the files

- [x] 2.1 `lib/species.ts`: in-memory `listSpecies(filters)` (name search, habitat, size band, status, sorted by common name), `getSpeciesBySlug`, `countSpecies`; keep names and shapes; add a unit test for the filter rules (search with `%`, habitat, size band edges, status, empty result); verify the test matches what the SQL did
- [x] 2.2 `lib/species.ts`: featured-month reads (`getCurrentFeature`, `getHomeFeatures`, `listArchive`) over `featuredMonths`, computed inside `use cache` with `cacheLife("hours")`; add a unit test for the month and the fall-back to the latest earlier month, including month end; verify
- [x] 2.3 `lib/facts.ts`: `listFacts`, `countFactsByTopic`, `getFactOfTheDay` over `factEntries`; unit test that the fact of the day is never a myth and changes by date; verify
- [x] 2.4 `lib/journeys-read.ts`: find the journeys by species slug (join) instead of the species `id`; verify a species with a data set still shows its map and one without shows none

## 3. Pages arrive whole

- [x] 3.1 `/sharks/[slug]`: `generateStaticParams` for all slugs, remove `connection()`, move the journeys map into its own `Suspense` below the fold; verify the first response contains the shark's name and summary, and an unknown slug gives the not-found page
- [x] 3.2 `/` (home), `/shark-of-the-month` and its archive: remove `connection()` and the page-level `Suspense` blocks; verify the first response contains the shark's name
- [x] 3.3 Quiz result pages: confirm they are built ahead (they use the content files); verify
- [x] 3.4 `/sharks`, `/facts`, `/compare`: put only the address-dependent results inside the small boundary; heading, intro, filter form and topic list stay outside; verify a filtered address still shows the correct count and the 360px layout, and a filter with no results still shows its message
- [x] 3.5 `/vote`, `/account`, `/delete-account`: keep per-visitor, use `PageLoading` (carried from the `quiet-loading-placeholder` branch); verify a signed-out visitor still cannot vote and the vote page still shows the candidates

- [x] 3.6 Follow-up after Robin said the vote page is where he sees the wait most: `/vote` shows its heading and candidates at once (built ahead, hourly), and only the visitor's own parts load after; verify signed-out shows the join invitation below the list, signed-in voting still works, and the candidates never move

## 4. Checks

- [x] 4.1 `pnpm format:check` (with `--end-of-line auto`), typecheck, lint, test, build; verify the build needs no database for the content pages (build with `DATABASE_URL` unset and see that it still succeeds for them)
- [x] 4.2 Run `next start` locally; run the timing script and the "name is in the first response" check on the five pages; write the numbers into `design.md`'s notes; verify profile, Shark of the Month and home are within 0.1 s between first byte and whole page
- [x] 4.3 Run the 360px check script (kept in `C:\tmp\deep-theme\`) on the changed pages; verify no new overflow, one `h1` each, no console errors
- [x] 4.4 Show Robin the before and after numbers and the pages in the browser; get his OK before any push

## 5. Ship

- [x] 5.1 Push the branch and open a pull request (with Robin's go-ahead); verify CI passes
- [x] 5.2 Merge to `main` with Robin's go-ahead (no migration, no data step); then run the timing script on the live pages and read a profile's HTML; verify the numbers and that a freshly added test shark would appear (reason from the build; do not add content to production for the test); check `robots.txt` still allows indexing
- [ ] 5.3 Update `README.md` (how content goes live), `docs/workflow.md` if it mentions `seed:content` for content changes, `docs/roadmap.md` and `docs/handoff/latest.md`; archive the change in its own small pull request
