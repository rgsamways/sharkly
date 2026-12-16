## Context

`apps/web` uses Next.js 16.4.3 with `cacheComponents` and `partialPrefetching` on, Turbopack with a Tailwind loader rule (`next.config.ts`), React 19.3.0, and `eslint-config-next` 16.4.3. The latest stable release is 16.5.2 (checked with `npm view next dist-tags`). GitHub lists eight Next.js advisories from 2026-11-03 and 2026-12-15; seven are fixed in 16.5.2 and one (a cross-client response injection) in 16.4.5. `pnpm audit` (run 2026-12-15 before any change) saved its result in `C:\tmp\audit-before.json`: 22 findings (cross-spawn critical, high, high; Next.js 7 moderate; Hono 5; `@hono/node-server` 2; esbuild 1; minimatch 2; semver 2).

What Sharkly uses, found by searching the code:

- No `next/image` and no `proxy.ts` or `middleware.ts`, so the image optimization and middleware advisories probably do not reach it. [assumption: "probably", not proven; the upgrade removes the question].
- Route handlers exist under `app/api` (auth, cron).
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

- [unknown] Whether the 16.5 release notes list any behaviour change for `cacheComponents` or `partialPrefetching`. The first task reads them.
