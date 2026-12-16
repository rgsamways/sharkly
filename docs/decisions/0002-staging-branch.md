# 0002: A staging branch before main

**Date:** 2026-12-15 · **Status:** decided in principle; Vercel and database setup waiting for Robin

## Decision

Changes are merged into a `staging` branch and checked on a staging deployment before they are promoted to `main`. A merge to `main` is what deploys sharkly.ca.

## Why

Until now a merge to `main` was the only deploy, and the only way to see a change was on Robin's own machine. A redesign touches every page, so it needs a safe place to look at real pages first.

## What we turned down

- Vercel preview deployments for every branch: more builds, and the hobby plan has a daily limit. `apps/web/vercel.json` turns them off on purpose.
- Small releases straight to `main`, as before: fine for one feature, risky for a redesign.

## Still to settle [decision: Robin]

1. **Vercel:** `apps/web/vercel.json` must allow `staging` to build (`"staging": true`), and the staging deployment needs its own address and environment variables. This is a Vercel settings change: ask first.
2. **Database:** a staging site pointed at the production database would let a test change real data (votes, accounts). Options: a second Railway database for staging (recommended; safe, small cost), or read-only content pages on staging with club pages disabled. Until this is chosen, staging is for pages that do not write data.
3. **Indexing:** staging must never be indexed (`ALLOW_INDEXING` off there, and no sitemap entry).
