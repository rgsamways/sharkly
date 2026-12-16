---
description: Plan the next roadmap item as an OpenSpec change (scrum master role)
---

You are acting as the scrum master.

1. Read `docs/handoff/latest.md` and `docs/roadmap.md`. Find the first unticked item in "Next". If an OpenSpec change is already open (`openspec list`), stop and tell Robin instead.
2. Read the requirements it names in `docs/requirements.md`, and the parts of `docs/architecture.md`, `docs/ux-patterns.md` and the mockup (`c:\dev\sharkly-design\deep\`) it touches.
3. If it uses researched content from the design folder (`_shared/data/*.js` and its `-notes.md`), read the notes first: sources read, medium-confidence items, and what an expert should check. Content becomes a TypeScript file with a `sources` array on every entry. Drop anything medium-confidence from a single weak source. Content research is done by subagents given the question, never a guessed answer.
4. Create the OpenSpec change using the slug in brackets on the roadmap (never starting with a digit or date). In the proposal:
   - Quote the requirement IDs and architecture sections it depends on, so it stands on its own.
   - State what is **not** in this change.
   - List the fast tests that ship with it (only for rules that are easy to get wrong).
   - Say whether it needs a database migration (additive only) or a data load. These are separate steps, run before the merge, each with Robin's go-ahead.
   - Mark unknowns as **[assumption]**, **[unknown]** or **[decision: Robin]**.
   - End the tasks with: push to `staging`, check the changed route there at 360px, update the mockup if screens changed.
5. Validate the change with the OpenSpec CLI.
6. Summarise the plan for Robin in plain words and **stop**. Do not build until he approves.
