# 0005: Build the Deep look before staging is finished

**Date:** 2026-12-15 · **Status:** decided by Robin for `deep-theme` only

## Decision

`deep-theme` is built on a branch and merged straight to `main` (with Robin's go-ahead at each outward step), without waiting for `staging-setup` to be finished. Staging is finished before the first change that touches the database (for example `follow-a-shark`).

## Why

Robin wants the new look live as soon as possible, and nobody uses the site yet. `deep-theme` changes colours, type and layout only: no database, content, migration, seed or environment change. A bad result is undone with Vercel's instant rollback (promote the previous deployment) or by reverting the merge. Finishing staging needs Robin to sign in to the personal Vercel account and a database step, which would take the rest of the session. The staging route costs nothing either way (a second login in the existing Railway Postgres and a free Vercel preview), so skipping it tonight saves no money.

## What we turned down

- Finishing staging first (decision 0002's order): safer for later changes, but it delays the visible result for no gain on a styling-only change.

## Consequences

`CLAUDE.md` already says to merge to `main` with Robin's go-ahead until the staging checks pass. The checks for `deep-theme` rely on the local dev server, the 360px script and screenshots Robin sees before anything is pushed. The rule "staging before database changes" stands.
