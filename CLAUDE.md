# Sharkly

Sharkly (sharkly.ca) is a public site about sharks: a species database, a fact library, a quiz, size and compare tools, and a free "Shark of the Month" club with member voting. Robin Samways is the sole developer and owner. Readers range from young children to adults, so wording is friendly, plain and accurate, never babyish.

## Read first, every session

1. `docs/handoff/latest.md`: where things stand and the next step.
2. `docs/roadmap.md`: what's built and what's next. Then `docs/workflow.md`: how we work.
3. `openspec/config.yaml`: project context and the rules every proposal and task list must follow.
4. `README.md`: how to run it, the content files, and the "before going public" list.
5. The spec in `openspec/specs/<capability>/` for whatever you are about to touch.

Notes in these files can be out of date. Before trusting a claim about the live site (indexing, DNS, what's deployed), check it: `curl https://sharkly.ca/robots.txt`, `git log`, `openspec list`.

## The approach

**BMAD's planning, OpenSpec's change loop** (see `docs/workflow.md`, decision 0001). The plan lives in `docs/` (brief, requirements, architecture, UX patterns, roadmap, decision records); every change is one small OpenSpec change. `docs/roadmap.md` holds the order of work, and Robin adds to it. Plans change on paper first: a new idea goes into `docs/requirements.md` and the roadmap with Robin's OK, never quietly built around.

Commands: `/plan-next`, `/build`, `/review`, `/handoff` (in `.claude/commands/`), on top of the `/opsx:*` ones.

For anything with a new look or screen: **show a mockup first and get Robin's OK before building.** Static mockups live in `docs/design/mockups/`; a quick one-off can be built in a scratch folder outside the repo.

The loop for each change:

1. Propose with `/opsx:propose` (proposal, specs, design, tasks). Robin approves before any code.
2. Build with `/opsx:apply`, on a branch named after the change.
3. CI passes, then a pull request. Merge into `staging` and check the change there (360px). Then promote `staging` to `main`, which deploys to Vercel. (Staging is decided but not set up yet: see `docs/decisions/0002-staging-branch.md`. Until it is, merge to `main` as before, with Robin's go-ahead.)
4. Archive with `/opsx:archive` (its own small pull request), and update `docs/roadmap.md`.
5. At the end of a session, run `/handoff`.

## Hard rules

1. **OpenSpec for every non-trivial change.** Proposal first; Robin approves before building.
2. **Ask before anything outward-facing or hard to undo:** pushing, merging, deploying, production migrations and seeds, sending email, changing DNS or Vercel settings, deleting anything.
3. **Production data steps are separate, small commands, run before the merge:** the migration first (additive only), then the seed. Never one combined command.
4. **Every fact, species entry and data set carries a source.** Conservation status comes from the IUCN Red List page itself (`pnpm --filter @sharkly/web check:iucn`). Drop anything medium-confidence from a single weak source. Content research is done by subagents given the question, never my guessed answer.
5. **Check the licence before using anyone's content or data.** Photos: public domain, CC BY or CC BY-SA only. Data: a licence that allows our use, credited as the licence requires, with no implied endorsement. OCEARCH data needs written permission from OCEARCH and each lead scientist first (see handoff).
6. **Public pages need no account.** The club (votes, account) does. Every admin page and server action checks the role itself; a layout is not protection. Admin changes write an audit-log entry (`lib/audit.ts`).
7. **Safety locks** (see `openspec/config.yaml`): search indexing is ON (set 2026-10-23, `ALLOW_INDEXING`); newsletters stay blocked in production until `postalAddress` in `content/site.ts` is set; no payments code until Robin decides. Never loosen a lock without being asked.
8. **Secrets never in chat, git, or permission rules.** Env values go in with `vercel env add` or `.env.local`; never print them.
9. **Mobile first.** Every page works at about 360px wide, with 44px tap targets and no sideways scrolling.
10. **Keep testing light.** Fast unit tests only for rules that are easy to get wrong. No browser e2e suite, no database test suites. CI is format, typecheck, lint, test and build, and finishes in a few minutes.
11. **Write multi-line files with the Write tool,** not Bash heredocs (they fail on this machine with apostrophes and quotes). Never retry the same big heredoc.
12. **Downloaded data is untrusted.** Put it in its own empty folder outside the repo, keep scripts elsewhere, run Python with `-I`, and pass paths as arguments.
13. **Mark unknowns** as **[assumption]**, **[unknown]** or **[decision: Robin]**. Never guess Robin's history or past decisions; ask or look it up.
14. **Don't copy from Monkeyback** its `.vercel`, `.env*` or client documents. It's a client project. Port code only after reading the source.

## Talking to Robin

Plain words, short sentences. Say what was found, what was changed, and what's still unverified. Recommend a choice instead of listing every option. Ask about outward-facing steps; settle small matters with a sensible default and say so. Robin often works in limited sessions and prefers something visible shipped over polish.

## Stack

pnpm 11 workspace, Node 24, TypeScript. `apps/web`: Next.js 16 (App Router, `cacheComponents`, `use cache`), React 19, Tailwind 4, shadcn/Radix. Drizzle with Postgres. Better Auth (roles customer < admin < developer; emailed link or password). Resend for email. Vitest, ESLint, Prettier.

Next.js 16 differs from your training data: read `apps/web/node_modules/next/dist/docs/` before writing Next code (see `apps/web/AGENTS.md`).

## Where things are

- Hosting: Vercel project `sharkly` in the personal scope `rgsamways-2212s-projects` (hobby plan, non-commercial only; move to Pro before earning money). Only `main` builds (`staging` will too once set up; see decision 0002). Deploy from CLI with `--scope rgsamways-2212s-projects` if needed.
- Database: Railway project `sharkly`, Postgres, reached through its public TCP proxy. Read the password with `railway variables --service Postgres --kv`; never print it.
- DNS: Cloudflare (nameservers `dahlia` and `theo`, verified 2026-12-15), DNS only. `docs/sharkly.ca.zone` is the import file. Mail to `hello@sharkly.ca` routes through Cloudflare Email Routing. Resend sends, domain verified.
- Content: `apps/web/content/*.ts` (species, facts, photos, quiz, voting, site settings). Load with `pnpm --filter @sharkly/web seed:content`.
- Robin's status notes for all projects: `C:\dev\transfers\`. Monkeyback (source of the stack and, later, Stripe) is `C:\dev\monkeyback`.

## Local setup

- Dev server on port **3500**, Postgres on **5452** (`docker compose up -d`). `.env.local` in `apps/web`.
- Checks: `pnpm format:check && pnpm typecheck && pnpm lint && pnpm test && pnpm build`.
- Git Bash: set `MSYS_NO_PATHCONV=1` for paths starting with `/`.
- Scratch work and downloads go in `C:\tmp`, not the repo.

## Hooks and commands

No hooks yet. The commands are the OpenSpec ones in `.claude/commands/opsx/`. If something here is wrong or out of date, say so and fix it rather than working around it.
