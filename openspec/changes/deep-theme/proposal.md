## Why

Sharkly's look is a pale-teal card grid with sparkles. Robin chose the Deep look (dark page, one glow colour, big tight type, lists instead of tiles) and approved the mockup on 2026-12-15 (decision 0003). Every later feature (depth strip, journeys guide, the new pages) is designed in Deep, so the existing pages must move first, in one step, or the site will look like two different sites.

## What Changes

- **New look on every existing page.** Dark only. Near-black page, one glow colour, warm off-white text, Space Grotesk and Geist Mono (self-hosted). The design tokens move into the Tailwind 4 theme layer (R-13).
- **Header and footer** restyled. Same links as today (no link to a page that does not exist yet). The sticky header stays. (R-14)
- **Soft sunlight glow** at the top of the page that fades as you scroll. Its rays are soft, not sharply defined, like light in real water (R-15). Static, never animated.
- **Reading-progress line** on wide screens: "reading N%", never metres (R-16).
- **Lists, not tiles.** The existing card grids become ranked lists and rows with thin rules (R-25 to R-36), on the home page, all the sharks, Shark of the Month and its archive, facts, quiz, vote, size lineup, compare, join, sign-in, account, credits, privacy and terms.
- **Photos only on a shark's own page** (and the Shark of the Month feature on its own page). Lists and cards lose their photos. **This is a visible change from today; Robin confirms it.** Credits stay under every photo that is shown.
- **The sparkle effects are retired**: sparkles, glitter, logo shimmer, button shine, card lift, the "✦" label stars. **BREAKING** for the `sparkle-flair` capability, which is removed.
- **The light/dark switch is retired.** There is one theme. The token layer stays, so a light "Shallows" variant can be added later as its own change.
- **Fixes found on the way:** the home page has no `h1` in the browser; many small tap targets (under 44px) at 360px. Both are fixed on the pages restyled here.
- **Contrast check** of every token pair against WCAG AA (the mockup was never checked).

Not in this change: the depth strip (own change), three-way compare, new pages (about, search, explore, journeys guide and the rest), any database or content change.

## Capabilities

### New Capabilities

- `deep-look`: the site's visual system: dark theme, tokens, fonts, sunlight glow, reading-progress line, lists instead of tiles, contrast and phone-size rules.

### Modified Capabilities

- `site-chrome`: the keyboard focus ring becomes the Deep glow ring (3px, no rounded outline rule).
- `species-photos`: photos are shown on a species' own page and on the Shark of the Month feature, no longer on cards, lists, the home page, the archive or the quiz result.

### Removed Capabilities

- `sparkle-flair`: every requirement is removed (retired by R-13).

## Impact

- `apps/web/app/globals.css` (tokens, glow, gauge, removal of sparkle CSS), `app/layout.tsx` (fonts, no theme script), `lib/theme.ts` (retired), site header, footer, nav, user menu, theme switch, `sparkle.tsx`, `shark-card.tsx`, `fact-card.tsx`, `featured-shark.tsx`, `size-bar.tsx`, `link-button.tsx`, `components/ui/*` colours, and every page under `app/(site)/`.
- New: font files in `apps/web/public/fonts/` (Space Grotesk and Geist Mono, SIL Open Font License, with the licence text), one small client component for the glow fade and progress line.
- No database, migration, seed, environment variable or dependency change. No new network request (fonts are self-hosted).
- The look is built on a branch and merged to `main` with Robin's go-ahead; staging is not set up yet (decision on 2026-12-15). A bad result is undone by Vercel's instant rollback to the previous deployment.
- Safety locks untouched: indexing, newsletters, payments, role checks.
