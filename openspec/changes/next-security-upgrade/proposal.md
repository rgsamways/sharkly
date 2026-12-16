## Why

Sharkly runs Next.js 16.4.3. On 2026-12-15 Next.js published security advisories on GitHub (five rated high, three moderate in the 16.5.2 release), all fixed in **16.5.2**, the current stable release and the same major version. `pnpm audit` today reports 22 findings (1 critical, 2 high, 18 moderate, 1 low), of which 7 are in Next.js itself (all moderate); the audit database had not yet picked up the advisories published today when this was written. The GitHub advisories include:

- denial of service in image optimization (two advisories) and in HEAD handling of streaming route handlers;
- platform credential disclosure through Server Action redirect chains (Sharkly uses Server Actions for voting and sign-in);
- build artifacts and Server Action encryption keys exposed by an unsafe `distDir`;
- an authorization bypass in middleware (proxy) through duplicate query parameters;
- cross-site scripting through cross-origin link prefetch;
- Turbopack font fetching trusting compromised certificate authorities;
- the cache advisories the audit already lists (cross-user disclosure, poisoning, root-params leaks, cross-client response injection, HttpOnly cookie exposure, SVG rejection bypass).

Sharkly may not use every affected feature (see design.md), but it is a public site with accounts and votes, and staying on a patched release is cheaper than proving each advisory does not apply. The other audit findings (cross-spawn, Hono, esbuild, minimatch, semver) arrive through the `shadcn` package and the linter; most are Windows-only or developer-tool paths. They are cleaned up where a bump is simple.

This is housekeeping that comes before the Deep redesign touches every page.

## What Changes

- Upgrade `next` and `eslint-config-next` from 16.4.3 to 16.5.2 in `apps/web`. React stays as it is unless the Next.js guide requires otherwise.
- Read the Next.js upgrade guides bundled in `node_modules/next/dist/docs/` first, and apply only changes they require. No blanket codemods.
- Bump `shadcn` (4.22.1 to the latest 4.x) and, only if audit findings remain after that, pin the vulnerable transitive packages (`cross-spawn` to 7.1.2 or newer) with a pnpm override. Do not change what the site looks like.
- Record `pnpm audit` before and after in the change's notes.
- Make sure the notice "Next.js 16.4.3 has a known security vulnerability" no longer prints from `next dev` and `next build`.

Not in this change: the Deep redesign, new features, the move to a newer React or Next.js major version, canary releases, any database change, and changes to `ALLOW_INDEXING`, newsletters or payments (no safety lock is touched).

No part of this change is **BREAKING** for visitors. For Robin: the site behaves the same, and a few developer commands may print slightly different output.

## Capabilities

### New Capabilities

- `dependency-security`: the production site runs a framework release with no known high or critical advisories at the time of release, and this is checked before merging.

### Modified Capabilities

None.

## Impact

- `apps/web/package.json`, `pnpm-lock.yaml`, possibly `pnpm-workspace.yaml` (override) and `apps/web/next.config.ts` if the guide requires a setting.
- Production build on Vercel (merge to `main` deploys; no database step).
- Staging is not set up yet (`docs/decisions/0002-staging-branch.md`), so this change is checked locally, in CI, and on the live site right after the merge.

## What Robin needs to decide

- Approve the plan. Nothing else is needed.
- [assumption] A minor bump to 16.5.2 is acceptable. If the release notes show a behaviour change that affects caching (`cacheComponents`), I will stop and ask before going on.
