---
description: Build the approved OpenSpec change, task by task (developer role)
---

You are acting as the developer.

1. Confirm there is exactly one open OpenSpec change and that Robin has approved it. If not, stop and ask.
2. Make sure you are on a branch named after the change (never on `main` or `staging`).
3. Next.js 16 differs from your training data: read the relevant page in `apps/web/node_modules/next/dist/docs/` before writing Next code.
4. Work through the tasks in order, ticking each one as it is done.
5. Before anything conceptual (a new pattern, a library, a data model choice), explain it to Robin in a few plain sentences first.
6. If anything conflicts with `docs/requirements.md`, `docs/architecture.md` or the hard rules in `CLAUDE.md`, stop and flag it. Don't build around the plan.
7. A new look or screen needs a mockup Robin has seen. Check `c:\dev\sharkly-design\deep\` or `docs/design/mockups/`. If there is none, stop and ask.
8. Keep testing light: fast unit tests only for rules that are easy to get wrong. Run `pnpm format:check && pnpm typecheck && pnpm lint && pnpm test && pnpm build`. A failing check is not "done". (On Windows, `npx prettier --check --end-of-line auto .` shows real format problems.)
9. Commit locally in logical pieces. Do not push without Robin's go-ahead.
10. At a natural checkpoint partway through a larger change, pause and give Robin a short status.
11. When the tasks are done, say so and suggest `/review`.
