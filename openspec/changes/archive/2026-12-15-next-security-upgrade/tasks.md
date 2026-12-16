## 1. Read and record

- [x] 1.1 Read the Next.js 16.5 release notes and the upgrade guides in `apps/web/node_modules/next/dist/docs/01-app/02-guides/upgrading/`; verify the notes list any change to caching, prefetching, Turbopack or Server Actions, and stop and ask Robin if one affects us
- [x] 1.2 Save `pnpm audit` before any change (already saved to `C:\tmp\audit-before.json`: 22 findings) and write the counts into `design.md`; verify the file is readable

## 2. Upgrade

- [x] 2.1 Set `next` and `eslint-config-next` to 16.5.2 in `apps/web/package.json` and install; verify `pnpm why next` shows one version, 16.5.2, and the notice about a known vulnerability no longer prints from `next build`
- [x] 2.2 Apply only the code or config changes the guide requires (none expected); verify `pnpm typecheck` and `pnpm lint` pass
- [x] 2.3 Bump `shadcn` to its latest 4.x and re-install; verify `pnpm build` still passes and the home page keeps its styles locally
- [x] 2.4 If `cross-spawn` is still below 7.1.0, add a pnpm override to a patched 7.x (check where pnpm 11 wants it); verify `pnpm why cross-spawn` shows only patched versions
- [x] 2.5 Run `pnpm audit` again and compare with the saved copy; verify the Next.js findings are gone and write each remaining finding, with its path and reason, into the notes in `design.md`

## 3. Check

- [x] 3.1 Run `pnpm format:check` (use `npx prettier --check --end-of-line auto .` for Windows line endings), `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build`; verify all pass
- [x] 3.2 Start Docker and the dev server (port 3500) and open `/`, `/sharks`, the great white shark profile with its journeys map, `/facts`, `/quiz`, `/vote`, `/credits` and `/sign-in`; verify each loads with no error in the terminal or browser console
- [x] 3.3 Check `/` and the great white shark profile at 360px wide with the browser script in `C:\tmp\journeys-mock-script\`; verify no sideways scrolling (the upgrade should not change this)

## 4. Release

- [x] 4.1 Push the branch and open a pull request (with Robin's go-ahead); verify CI passes and the pull request lists the before and after audit counts and the remaining findings
- [x] 4.2 Merge to `main` with Robin's go-ahead (no staging yet; no migration or data load); then check the live pages listed under Migration Plan; verify each loads and the Vercel deployment is the latest (live pages checked 2026-12-15; a real vote and a real sign-in were not tried)
- [x] 4.3 Archive the change in its own small pull request and update `docs/roadmap.md`
