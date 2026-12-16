## Context

`apps/web` uses Next.js 16.4.3 with `cacheComponents` and `partialPrefetching` on, Turbopack with a Tailwind loader rule (`next.config.ts`), React 19.3.0, and `eslint-config-next` 16.4.3. The latest stable release is 16.5.2 (checked with `npm view next dist-tags`). GitHub and the 16.5.2 release notes list eight advisories published on 2026-12-15 (five high, three moderate), all fixed in 16.5.2, and earlier cache advisories (November) that were fixed in 16.4.5 and later. No fix for the December ones exists on the 16.4 line, so 16.5.2 is required. `pnpm audit` (run 2026-12-15 before any change) saved its result in `C:\tmp\audit-before.json`: 22 findings (cross-spawn critical, high, high; Next.js 7 moderate; Hono 5; `@hono/node-server` 2; esbuild 1; minimatch 2; semver 2).

What Sharkly uses, found by searching the code:

- No `next/image` and no `proxy.ts` or `middleware.ts`, so the image optimization and middleware advisories probably do not reach it. [assumption: "probably", not proven; the upgrade removes the question].
- Route handlers exist under `app/api` (auth, cron).
- Server Actions are used for voting and sign-in, so the Server Action redirect-chain advisory applies.
- Server Actions, Turbopack and `cacheComponents` are used, so the cache, `distDir`, font-fetching and prefetch advisories are the ones that could matter.
- `shadcn` is listed under `dependencies` in `apps/web/package.json`, but the site only uses it for the stylesheet import `shadcn/tailwind.css`. Its tool dependencies (`@modelcontextprotocol/sdk`, `@dotenvx/dotenvx`, Hono, cross-spawn) do not run on the live site.

## Goals / Non-Goals

**Goals:**

- Run a patched Next.js on the live site, with no change to what visitors see.
- Leave a clear record of what was fixed and what remains in the audit.

**Non-Goals:**

- A major version jump, canary releases, new features, React upgrade for its own sake, restyling, any database or content change.
- Moving to a different shadcn setup.

## Decisions

**1. Upgrade `next` and `eslint-config-next` together to exactly 16.5.2.**
Both are pinned exactly today (no caret), and they are released in step. 16.5.2 is the version the advisories name as patched. A patch-level choice avoids opting into more than needed; there is no later 16.5 release.
_Alternative: `next upgrade --agent=security`._ It would choose the version for us and hand the job to another agent. Manual is simpler for one app and keeps the diff small and readable.

**2. Read the bundled guides before touching code, and change only what they require.**
The guides are in `apps/web/node_modules/next/dist/docs/01-app/02-guides/upgrading/` and the release notes for 16.5. Next.js 16 differs from older versions and from what I remember, so the docs are the source. If anything in `cacheComponents` or `partialPrefetching` changes behaviour, stop and ask Robin before going on.

**3. Handle the audit's other findings in a fixed order, and stop when one step clears them.**

1. Upgrade `next` and `eslint-config-next` (clears the Next.js findings).
2. Bump `shadcn` to its latest 4.x (4.24.1 at the time of writing), which may pull newer Hono, MCP SDK and cross-spawn.
3. If `cross-spawn` is still below 7.1.0, add a pnpm override pinning it to a patched 7.x. (pnpm 11 reads `overrides` from `pnpm-workspace.yaml`; confirm in the pnpm docs before writing.) The patched 7.x line (7.1.2 at the time of writing) is chosen over 8.0.0 so the major version stays the same for the packages that depend on it.
4. Anything still reported is written down, not forced.
   _Why not move `shadcn` to devDependencies now:_ the Vercel build installs dev dependencies as well, but changing where a package sits is a separate question. It would shrink `pnpm audit --prod` without fixing anything. If Robin wants it, it is its own tiny change.

**4. The check is the existing CI plus a short manual pass.**
No new tests: this is a version bump and the rule to keep (the site works) is covered by existing tests and the build. A manual pass runs the site locally against the Docker database and opens the main pages, including the great white shark profile (database-backed, `use cache`), vote and sign-in. This is the best way to catch a caching change that tests would not.

**5. Release.**
Staging does not exist yet (`docs/decisions/0002-staging-branch.md`), so the order is: branch, CI passes, Robin says go, merge to `main`, then check the live pages straight away. Rollback is reverting the pull request; Vercel can also promote the previous deployment.

## Risks / Trade-offs

- [16.5.2 changes caching behaviour and a page shows stale or wrong data] → manual pass on the database-backed pages; read the release notes first; stop and ask if the guide lists a caching change.
- [Turbopack or the Tailwind loader rule breaks on a build] → the CI build and a local build catch it before merge.
- [A dependency bump pulls a breaking change into the shadcn stylesheet import] → check that `/` renders with its styles locally; revert that bump alone if it does not.
- [The audit still shows findings we cannot fix] → written down with the reason (spec: remaining findings are explained).
- [A security upgrade is merged to production with no staging] → small change, easy rollback, live check straight after.

## Migration Plan

No database change, no environment change. Merge after CI and Robin's go-ahead; Vercel deploys `main`. Check the home page, `/sharks`, the great white shark profile, `/facts`, `/quiz`, `/vote`, `/credits` and `/sign-in` on sharkly.ca, at phone width as well.

## Open Questions

- Resolved in task 1.1: the 16.5.0 to 16.5.2 release notes (saved in `C:\tmp\next-16.5.0-notes.md`) list no breaking change. They list many internal fixes to `use cache`, partial prefetching and root params, so those pages get a manual check.

## Results (2026-12-15)

**Audit, before and after** (`pnpm audit`, saved as `C:\tmp\audit-before.json` and `C:\tmp\audit-after.json`):

|                 | Before                                      | After            |
| --------------- | ------------------------------------------- | ---------------- |
| Total           | 22 (1 critical, 2 high, 18 moderate, 1 low) | 3 (all moderate) |
| Production only | not recorded                                | 1 (moderate)     |

What fixed what:

- `next` and `eslint-config-next` 16.4.3 to 16.5.2: all Next.js findings (7 in the audit, plus the eight published on GitHub today).
- `shadcn` 4.22.1 to 4.24.1: all Hono and `@hono/node-server` findings.
- pnpm overrides in `pnpm-workspace.yaml`, same major version each: `cross-spawn` to 7.1.2 (the critical and two high findings), `semver` 7 to 7.8.6 and `semver` 6 to 6.3.2.
- `pnpm-workspace.yaml` also holds a release-age rule that holds back brand-new releases. pnpm added exclusions for the 16.5.2 packages (published the same day); I trimmed them to exactly those versions and removed the old 16.4.3 ones.

**Findings left, and why** (the spec asks for each to be explained):

1. `esbuild` (moderate, `<=0.24.2`): arrives through `drizzle-kit` and its `@esbuild-kit` loader. It is a developer tool for migrations; the live site does not run it, and the advisory is about esbuild's dev server, which is not used. A fix needs a new `drizzle-kit`. Look again when `drizzle-kit` releases one.
2. `minimatch` (two moderate): arrives through `eslint-config-next` and the TypeScript ESLint packages. Lint-time only. A fix is a major-version jump inside those packages; wait for `eslint-config-next` to move.
3. The one production-only finding is item 1 (`esbuild`, reached through `better-auth`'s `drizzle-kit` dependency); it is not loaded by the running site. [assumption: checked from the dependency path, not by tracing runtime imports.]

Next look: run `pnpm audit` again at the next dependency update, or sooner if the Deep theme change touches dependencies.

**Checks run:** `prettier --check`, `pnpm typecheck`, `pnpm lint`, `pnpm test` (15 files, 81 tests) and `pnpm build` all pass; the build prints no vulnerability notice. Dev server on 3500 against the local database: `/`, `/sharks`, the great white and whale shark profiles, `/sharks/sizes`, `/compare`, `/facts`, `/quiz`, `/vote`, `/credits`, `/sign-in`, `/join`, `/shark-of-the-month`, `/privacy`, `/terms`, `/sitemap.xml` and `/robots.txt` all return 200 with no errors in the dev log. The great white profile shows the journeys section and the DFO credit. At 360px wide (headless Chrome): no sideways scrolling and no console errors on eight pages.

**Not caused by this change, noticed on the way** (live sharkly.ca, still on 16.4.3, behaves the same):

- In the browser the home page has no `h1` in the live document, although the server HTML contains one (so it is probably inside streamed fallback markup). Worth fixing in `deep-theme` (R-06).
- Many small links and buttons are under 40px tall at 360px (for example 141 on `/credits`, 90 on `/facts`). Some are inline links in running text. Worth a proper pass in `deep-theme` (R-06).

**Not tested:** Server Actions by actually submitting a vote or signing in (the pages render and the build passes, but no form was submitted); a real phone; production behaviour (it is checked right after the merge).
