# 0004: Researched content becomes TypeScript files with sources and a confidence marker

**Date:** 2026-12-15 · **Status:** decided

## Decision

Each researched data file in the design folder becomes `apps/web/content/<name>.ts`, typed, with a `sources` array on every entry and a `confidence` field (`high` or `medium`). Static text content is not loaded into the database. Each file's research notes are kept in `docs/content-notes/<name>.md`. Medium-confidence entries show a plain marker on the page until an expert check is recorded. Robin reads each file before its page ships.

## Why

- Hard rule 4: every fact carries a source, and weak single-source claims are dropped.
- The research notes list what was read, what disagreed and what could not be confirmed; losing them would lose the review trail.
- A TypeScript module is cheaper and simpler than a table plus a seed step, and avoids a migration per page. Only data that is large or queried (tag positions, depth series) goes in Postgres.
- A small unit test per file can check the shape (sources present, URLs parse, no duplicate ids, medium entries explained).

## What we turned down

- Seeding all content into tables: more migrations and seed steps for text that changes rarely.
- Shipping the `.js` data files as they are: no types, no source check, browser-only.
- Hiding medium-confidence items: the marker is honest and lets Robin and readers see the limits.
