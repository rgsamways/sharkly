---
description: Close out the session: handoff note, roadmap, decision records
---

1. Before writing anything, check the claims you are about to repeat: `git log`, `git status`, `openspec list`, and `curl https://sharkly.ca/robots.txt` or the live page if the note says something is deployed. Notes go stale.
2. Rewrite `docs/handoff/latest.md`:
   - What was done this session (change names, roadmap items ticked).
   - Current state: open changes, what is on `staging`, what is on `main` and live, anything uncommitted.
   - Next step: the next roadmap item, or what is blocking it.
   - Open questions for Robin.
     Save a dated copy beside it as `docs/handoff/YYYY-MM-DD.md`.
3. Update `docs/roadmap.md`: tick archived items, move in-progress ones.
4. If a big choice was made (anything someone would later ask "why did we do it this way?"), add a decision record in `docs/decisions/` using `docs/decisions/TEMPLATE.md`.
5. If anything went wrong or slowed us down, add it to the Lessons section of `docs/handoff/latest.md`, with the fix.
6. Tell Robin in two or three sentences what changed and what is next.
