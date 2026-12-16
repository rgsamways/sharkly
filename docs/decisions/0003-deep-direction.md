# 0003: The Deep direction for the redesign

**Date:** 2026-12-15 · **Status:** decided in principle; Robin has not approved any specific build

## Decision

The redesign is **Deep**: a near-black page, one glow colour, big tight type, list layouts, depth that is real (a depth strip per species, real coastlines, deep time as a true scale), photos only on a shark's own page. The mockup is `c:\dev\sharkly-design\deep\` (36 pages, outside git).

## Why

Robin chose it from three static directions (Deep, Specimen Plate, Tag and Track) and asked for all of its pages and features. It looks genuinely different from the current pale-teal card grid, and it fits the site's real strength: sourced data that can be shown, not just listed.

## What we turned down

- **Specimen Plate** and **Tag and Track**: the other two directions (still in `specimen/` and `track/`, not chosen).
- Keeping the current look and adding features on top: would leave the new pages looking unlike the rest.
- A light "Shallows" variant now: kept as a later option; ship dark first (see `docs/architecture.md`). [decision: Robin]

## Consequences

Every existing page gets restyled in one foundation change (`deep-theme`). The mockup is a design reference, not code to ship: pages that build from `.js` data files in the browser are rebuilt server-side.
