# How we run this project

## The approach in one line

**BMAD's planning, OpenSpec's change loop.** The redesign ("Deep") and its features are planned up front in the documents in `docs/`, then built one small, reviewable OpenSpec change at a time.

Same setup as Porch Post and Homestead: BMAD is followed by hand, as documents, not installed as a tool.

## How BMAD maps onto Sharkly

| BMAD piece                                    | Where it lives here                                                                       |
| --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Analyst: project brief                        | `docs/brief.md`                                                                           |
| Product manager: requirements                 | `docs/requirements.md` (IDs `R-…`)                                                        |
| Architect: technical design                   | `docs/architecture.md`                                                                    |
| UX designer: screens and flows                | `docs/ux-patterns.md`, and the Deep mockup in `c:\dev\sharkly-design\deep\` (outside git) |
| Scrum master: ordered, self-contained stories | `docs/roadmap.md` and `/plan-next`                                                        |
| Developer: builds one story                   | One OpenSpec change and `/build`                                                          |
| QA: reviews each story                        | `/review`                                                                                 |

The planning documents are written from the design folder's briefs and research, not from memory. Researched content stays marked **[medium confidence]** until Robin has read it.

## The loop

For every roadmap item, in order:

1. **`/plan-next`**: write the next unticked roadmap item as an OpenSpec change that quotes its requirement IDs. Robin approves it.
2. **`/build`**: build that one change on a branch named after it, task by task.
3. **`/review`**: check it against the requirements, the architecture and the hard rules.
4. **Release** (below): staging, then `main`. Archive with `/opsx:archive` in its own small pull request.
5. **`/handoff`**: update `docs/handoff/latest.md`, the roadmap and any decision records.

The OpenSpec commands in `.claude/commands/opsx/` still do the underlying work. The four commands above wrap them with the planning documents.

## Releasing: staging, then main

- Work on a branch named after the change. CI runs on the pull request.
- Merge the branch into `staging`, with Robin's go-ahead. Check the changed route there at 360px, and on a real sign-in if the change touches the club.
- Promote `staging` to `main` with a pull request. Merging to `main` deploys sharkly.ca.
- Data steps stay separate small commands, run before the merge that needs them: migration first (additive only), then the seed. See `docs/decisions/0002-staging-branch.md` for what staging does and does not isolate.

## When the plan needs to change

- New idea: add it to `docs/requirements.md` and `docs/roadmap.md`, with Robin's OK. Never quietly build around the plan.
- A discovery that breaks an assumption: update `docs/architecture.md` first, then write a change for it.
- A new look or screen: show a mockup and get Robin's OK first.
- Big choices get a record in `docs/decisions/`.
