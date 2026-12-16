# Architecture

_Written 2026-12-15. It describes the stack as it is (checked in `apps/web`) and how the Deep programme fits into it. Change it here first, with Robin's OK, before building around it. Requirement IDs (R-…) are in `docs/requirements.md`._

## The stack (as it is)

pnpm 11 workspace, Node 24, TypeScript. `apps/web`: Next.js 16 (App Router, `cacheComponents`, `use cache`), React 19, Tailwind 4, shadcn/Radix. Drizzle with Postgres on Railway. Better Auth (roles customer < admin < developer; emailed link or password). Resend for email. Vercel (hobby plan) for hosting. Vitest, ESLint, Prettier. Next.js 16 differs from older versions: read `apps/web/node_modules/next/dist/docs/` first (see `apps/web/AGENTS.md`).

## How content reaches a page today

- **Content files** in `apps/web/content/*.ts` (species, facts, quiz, voting, site settings, journeys dataset list, land outline, photo credits) are the source of truth for words and sources.
- **Species and facts** are loaded into Postgres by `seed:content` (`scripts/seed-species.ts`) and read through `lib/*.ts` with `use cache`.
- **Journeys** are loaded by `seed:journeys` into the table `shark_journeys` (`db/journeys-schema.ts`: id, species, dataset key, tag id, label, `points` as `[lat, lon, unix seconds]`), read by `lib/journeys-read.ts`. Pure rules live in `lib/journey-rules.ts` and `lib/journey-map.ts`, with unit tests.
- Pages under `app/(site)/`: home, sharks, compare, facts, quiz, shark-of-the-month, vote, credits, join, sign-in, account, privacy, terms and the auth pages.
- Reads that touch the database call `await connection()` inside a Suspense boundary so the build never touches the database.

## What the redesign changes

### 1. Theme (R-13 to R-16)

- The mockup's tokens (`--color-bg`, `--color-bg-deep`, `--color-surface`, `--color-surface-2`, `--color-ink`, `--color-ink-muted`, `--color-rule`, `--color-glow`, `--color-on-glow`, `--font-*`, `--text-xs` to `--text-3xl`, `--radius-*`, `--spacing`) were named for Tailwind 4 so they can move into `@theme` in `app/globals.css`.
- The current site has a light and a dark theme with a switch (`data-theme` on `<html>`). Deep is dark. [decision: Robin] whether the switch stays with a light "Shallows" variant or is retired. Recommendation: **ship Deep dark-only first**, keep the token layer so a light variant can be added later as its own change.
- Fonts (Space Grotesk, Geist Mono, both OFL) are self-hosted through `next/font/local` or `@font-face` in the app, not a network request.
- The sunlight glow and reading-progress line are small client components or pure CSS. The page background no longer shifts with a fake "depth"; the glow is static CSS (R-15, R-16).
- Tokens must pass AA contrast; the mockup has **not** been checked with a contrast tool, so that check is part of the foundation change.

### 2. Server-rendered pages (R-09)

The mockup builds most pages from `_shared/data/*.js` in the browser. That cannot ship. In the real site:

- Content is TypeScript, rendered on the server. Pages that are mostly text (glossary, zones, canada, tracker, cages, cousins, food web, evolution) render fully without JavaScript and add filters, toggles and steppers as small client components on top.
- Interactive tools (dive, journeys timeline, follow, games) are client components fed by server-supplied JSON. They show a plain-text description and the key facts when JavaScript is off.
- Charts and maps are inline SVG generated on the server where they are static (the land path is built once; see "Maps"), and by small client components where they respond to a scrubber.

### 3. Content files (R-12, R-80 to R-85)

- Convert each researched `.js` file to `apps/web/content/<name>.ts` with typed entries. Every entry has `sources: { label: string; url: string }[]` (at least one) and `confidence: "high" | "medium"`. A medium entry may carry a `note` the page shows.
- Files: `timeline`, `lineages`, `zones` (zones and ocean facts), `currents`, `canada`, `anatomy`, `glossary`, `tracking`, `neighbours`, `cousins`, `cages`. Each keeps its `-notes.md` as `docs/content-notes/<name>.md` (sources read, blocked pages, disagreements, what could not be confirmed, what an expert should check), so the review trail survives.
- A fast unit test per file checks the shape: at least one source on every entry, URLs parse, no duplicate ids, medium entries have a note. This is the kind of rule that is easy to get wrong.
- No database table is needed for static text content. Reading a TypeScript module is cheaper and simpler than seeding, and avoids a migration for each page.
- Search (R-20) is built from these files at build time into a small index, so no service is needed.

### 4. Journeys data (R-39 to R-41)

- White shark positions already exist in `shark_journeys`. The timeline (R-40) can read from it.
- **Depth and temperature series (R-41) need a new additive table**, for example `shark_depth_series` (tag, day index, min, mean, max depth, mean temperature, plus a 24-value hourly profile per tag). The mockup file `depth.js` has 261,230 readings reduced to daily summaries for 29 tags. A change that adds this table follows hard rule 3: migration first (additive only), then a separate seed command, both before the merge and each with Robin's go-ahead.
- Per-tag summaries (days of data, tagging position, farthest distance, southmost and northmost latitude) are **computed**, not stored, and covered by tests (they were error-prone in the mockup: tag times were once rounded to half days; one tag with a blank transmitter id mismatched its depth series).
- Do not publish tag nicknames, colour codes or transmitter ids. Label "Shark N". Label the hour-of-day chart "time as published".
- Mako and Greenland follow the same loader, after checking the land outline and file layout (R-39).

### 5. Maps

- One Mercator projection for land, graticule, routes and labels, so shapes line up.
- Land is Natural Earth 1:50m (public domain), already in `content/land.ts` for the western North Atlantic (longitude -100 to -30, latitude 12 to 60). Arctic and eastern Atlantic maps need a wider outline first.
- The Gulf of St. Lawrence outline is ours and approximate: label it so; never present it as an official boundary.
- Static SVG paths are generated once (a script outside the app's runtime path) and committed as a content file, so the maps work without JavaScript.

### 6. Pages and routes (proposed)

| Route                                        | From                   | Requirement  |
| -------------------------------------------- | ---------------------- | ------------ |
| `/` and existing routes                      | restyle                | R-25 to R-36 |
| `/journeys`                                  | guide, then timeline   | R-37, R-40   |
| `/follow`, `/follow/[tag]`                   | follow a shark         | R-41         |
| `/dive`, `/zones`                            | dive and zones         | R-42, R-43   |
| `/currents`, `/canada`                       | oceanography, Canada   | R-44, R-45   |
| `/evolution`                                 | deep time and lineages | R-46, R-47   |
| `/anatomy`, `/how-sharks-work`               | anatomy                | R-48, R-49   |
| `/tracker`, `/cages-and-tags`                | trackers, cages        | R-50, R-53   |
| `/food-web`, `/cousins`                      | neighbours             | R-51, R-52   |
| `/games`, `/games/[name]`, `/life-list`      | games                  | R-54, R-55   |
| `/glossary`, `/search`, `/explore`, `/about` | shared                 | R-19 to R-22 |

Each new route is added to the sitemap (R-24). Route names are suggestions from the mockup's file names; the proposal for each change confirms them.

### 7. Local-only state

Games, the life list and "following" use `localStorage` and say so on the page. No server writes, no account needed. If they become member features later, that needs a table, role checks and a privacy and terms update (decision: Robin).

### 8. Performance

The mockup measured idle main-thread time as 0 on the main pages, but scroll cost was higher on `dive` and `evolution` (the evolution dive is about 38,900 px tall, 42,700 px with other lineages on). Production must virtualise or lazy-render long lists, avoid layout work on scroll (use `IntersectionObserver`, not scroll handlers that measure), and keep the client bundle for each tool separate.

## Release and environments

- Branch per change, CI on the pull request (format, typecheck, lint, test, build), then `staging`, then `main`. See `docs/workflow.md` and `docs/decisions/0002-staging-branch.md`.
- Database steps: migration first (additive only), then seed, separate commands, before the merge that needs them.
- Staging needs its own database or read-only content pages, its own environment variables, and no indexing.

## Safety locks (unchanged)

Indexing on; newsletters blocked until `postalAddress` is set in `content/site.ts`; no payments code; secrets never in chat or git; admin actions check the role themselves; audit log on admin writes.

## Reuse and lifts from other projects

Nothing new is lifted. The design folder's `_tools/` scripts are read for method only; their paths point at `c:/tmp` and must be adjusted. `docs/design/images.jpeg` (unknown licence) is never committed.

## Risks

- **Scope.** About 25 features. Mitigation: one change each, content reviewed first, roadmap order approved by Robin.
- **Content review load.** Many medium-confidence items. Mitigation: markers on the page; cut rather than ship weak claims.
- **Client-only mockup code.** Several pages assume JavaScript. Mitigation: server-render text first (section 2).
- **Redesign touching every page.** Mitigation: staging, and the foundation change lands before features.
- **Untested.** Real 360px, phones, screen readers, a contrast tool, Firefox and Safari were not tested on the mockup. Mitigation: a checklist inside each change's tasks, and a manual pass on staging.
