# 0001: BMAD's planning with OpenSpec's change loop

**Date:** 2026-12-15 · **Status:** decided

## Decision

Sharkly follows BMAD's planning by hand (brief, requirements, architecture, UX, roadmap, decision records in `docs/`) and builds through OpenSpec, one small change at a time. Four commands wrap the loop: `/plan-next`, `/build`, `/review`, `/handoff`. See `docs/workflow.md`.

## Why

The Deep redesign and about a dozen features are too big to hold in separate small proposals alone. A planning set keeps the big picture, and OpenSpec keeps each change small and reviewable. This is the setup Robin already uses on Porch Post and Homestead.

## What we turned down

- No planning set, as `CLAUDE.md` said until today. Fine for small changes, too thin for a redesign.
- Installing BMAD as a tool. Too heavy for one person.
