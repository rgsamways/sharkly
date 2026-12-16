# UX patterns

_Written 2026-12-15 from the Deep mockup (`c:\dev\sharkly-design\deep\`, 36 pages, outside git; view with `python -m http.server 3800` in that folder, then open http://localhost:3800/deep/explore.html). The mockup leads: a new screen is shown there and approved by Robin before it is built (`docs/workflow.md`). Requirement IDs are in `docs/requirements.md`._

## Look

- Near-black page, one cold glow colour (links, focus, current item, lit routes and range bars), warm off-white text, muted grey for secondary text. Space Grotesk for everything, Geist Mono for small labels and numbers. Huge, tight headings.
- **No grid of tiles.** Content is a list: rows, ranked lists, indexed entries, tables, timelines. A two-column text layout is fine.
- **Photos only on a shark's own profile page**, in a constrained frame with a CSS-only edge fade (no blur or glass) and the credit directly beneath. Everywhere else: type, rules, colour and original inline SVG.
- No stickers, foil, shine, tickers, drifting or floating effects, sparkles, or looping animation. (The live "sparkle flair" is retired by R-13.)
- A soft sunlight glow at the top that fades on scroll (static CSS). A thin reading-progress line on wide screens, labelled "reading N%".

## Page frame

- Skip link, header with wordmark, menu (a native `<details>` on phones), search, Sign in, Join the club. Active item `aria-current="page"`.
- Footer: Explore (all the sharks, size lineup, compare, Shark of the Month, facts, quiz, vote), About (About, How shark journeys work, Credits, Privacy, Terms), the tagline, and the photo credit line.
- One `h1` per page, landmarks, `lang="en"`, a visible focus ring (3 px glow), tap targets at least 44 px (48 px in menus).
- Section markers are plain numbers (01, 02) or short labels. **Never a fake depth.**

## Components to build once and reuse

| Component                       | What it is                                                                                                                                                                                                                                                                       | Used on                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **Depth strip** (R-17)          | Horizontal bar, 0 to 2,500 m, square-root scale (a note says "scale stretched near the surface"), three named bands, range filled from min to max, numbers printed, arrow if deeper than the bar, "not on file yet" when empty. Compact variant in lists with one shared legend. | Profile, all the sharks, vote, compare, dive, home |
| **Source line**                 | A small block under every fact: labelled links, plus a `[source to add]` note while a source is missing.                                                                                                                                                                         | Everywhere (R-01)                                  |
| **Confidence marker**           | "Medium confidence" tag plus a one-sentence plain note, shown wherever the content file says medium.                                                                                                                                                                             | All researched pages (R-81)                        |
| **Fold-out**                    | Native `<details>` for technical detail ("How does this map work?", "How sure are we?").                                                                                                                                                                                         | Maps, cages, tracker, dive                         |
| **Filter bar**                  | Native labelled `<select>`s and buttons with `aria-pressed`; a live count ("Showing 12 of 50") in an `aria-live` region; Reset; an empty state. State kept in the address where useful (`?topic=`).                                                                              | Sharks, facts, lineup, canada, follow              |
| **Bar row**                     | Label above the bar (never on it), same text size as the page, 1 m rule lines, a sliver for tiny sharks, length printed. Same shared scale in a list.                                                                                                                            | Lineup, compare, profile size, games               |
| **Verdict**                     | Word plus symbol (✓ True, ◐ Partly true, ✗ Myth). Never colour alone.                                                                                                                                                                                                            | Facts, myth game                                   |
| **Map**                         | Inline SVG, one Mercator projection, Natural Earth land, graticule every 10° with mono labels, a few place labels, routes as single paths, first position an open circle and last a filled one.                                                                                  | Journeys, follow, currents, tracker, profiles      |
| **Numbered picker**             | Native buttons 1 to N plus "Show all"; the chosen one is filled and underlined and a status line says "Lit: Shark N". State is not colour alone.                                                                                                                                 | Maps                                               |
| **Scrubber and steps**          | A date range input plus Previous/Next step buttons; an optional Play button (1x, 4x, 16x) hidden under reduced motion; nothing runs until the reader presses Play.                                                                                                               | Journeys, follow                                   |
| **Stepper**                     | Previous/Next native buttons, "Step N of M" in a live region.                                                                                                                                                                                                                    | Cages, tracker, currents                           |
| **Family tree**                 | Nested native `<details>` with Expand all / Collapse all.                                                                                                                                                                                                                        | Cousins                                            |
| **Callout "How long is that?"** | Sits beside the thing compared, with the working shown and computed from the data.                                                                                                                                                                                               | Evolution                                          |

## Interaction rules

- Everything works with keyboard and touch. Native controls first; custom widgets only where nothing native fits.
- Live regions (`role="status"`) are written only when something meaningful changes, and debounced.
- Reduced motion: no smooth scroll, no Play buttons, no transitions beyond a one-off fade.
- Mockup limits are never copied as claims: "Mockup: nothing is sent" disappears when forms are real.
- Local-only state (games, life list, "following") says so on the page.

## Screens

The mockup's list is the screen list. Already live and being restyled: home, all the sharks, profile, Shark of the Month, facts, quiz, vote, lineup, compare, join, sign in, credits, privacy, terms. New: about, search, Explore, glossary, journeys guide, journeys timeline, follow, dive, zones, currents, Sharks of Canada, evolution, anatomy, how sharks work, tracker, food web, cousins, cages and tags, games (three) and life list.

Per-page notes taken from the mockup README:

- **Dive:** the first screen has a long technical paragraph that should move into a fold-out. Scroll depth is stretched near the surface and the page says so. Past 4,000 m the meter ends and says so.
- **Evolution:** one screen = 10 million years on a true linear scale; with lineages on, cards drift far from their dots on narrow screens and the page says so. Needs a better narrow-screen layout.
- **Facts:** 62 facts in one list is very tall; paginate or group by topic in production.
- **Food web:** swap the old fish-like shark drawing for the original `shark-outline.svg`.
- **Anatomy:** snout slightly long, tail wedge-like, marker numbers 1 to 17 then 21, fine detail small at 500 px. Diagram choice is [decision: Robin].
- **Profile (great white):** the mockup's illustrative routes are invented. In production the map uses real tracks only (already so on the live site).
- **Follow:** charts are drawn at the container's pixel width and redrawn on resize; check them at 360 px.

## Content voice

Plain words, short sentences, wonder without scare. Do not call sharks dangerous or safe. Do not use "living fossil" (say "long-lived lineage"). Prefer "readings" to "the shark was exactly at". Say "estimated position". State limits where the reader will see them, not in the footer.

## Not yet tested in the mockup

Real 360 px layout (only about 500 px was seen), real phones, screen readers, a contrast checker, Firefox and Safari, hand keyboard walk-through. Each change's tasks must include these for the pages it touches.
