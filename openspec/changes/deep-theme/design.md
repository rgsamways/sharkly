## Context

See `proposal.md` for why. The current site already routes its colours through CSS variables (`--bg`, `--fg`, `--accent` and so on in `app/globals.css`) mapped into Tailwind through `@theme inline`, and has a light and a dark theme chosen by `data-theme` on `<html>` (script in `lib/theme.ts`, switch in the header). Most components use token class names (`bg-bg`, `text-muted`, `border-line`). Fonts are Fredoka and Inter through `next/font/google`. Decoration (sparkle, glitter, shimmer, shine, lift) is plain CSS in `globals.css` plus `components/sparkle.tsx`.

The mockup (`c:\dev\sharkly-design\deep\style.css`, outside git) names its tokens for Tailwind 4: `--color-bg`, `--color-bg-deep`, `--color-surface`, `--color-surface-2`, `--color-ink`, `--color-ink-muted`, `--color-rule`, `--color-glow`, `--color-on-glow`, fonts, `--text-xs` to `--text-3xl`. The mockup is a reference, not code to ship: it was never checked for contrast, never tried at 360px, and its page layouts are static HTML.

## Goals / Non-Goals

**Goals:**

- One dark theme in the Tailwind `@theme` layer, adopted by every existing page.
- The existing feature behaviour is unchanged (quiz scoring, voting rules, filters, auth).
- Passes AA contrast and the 360px rules, with the home `h1` and tap targets fixed.

**Non-Goals:**

- No new pages, no depth strip, no three-way compare, no search or explore (they come in their own changes, so the header and footer link only to pages that exist).
- No light variant. No database, content or dependency change.
- No new animation.

## Decisions

**1. Keep the existing variable layer, replace its values and names where they differ.** Adopt the mockup's token names in `@theme` (`--color-bg`, `--color-ink`, `--color-glow` and so on) and keep short aliases for the old names only while components are moved over, then delete the aliases in the last task. Alternative: rename everything at once with find-and-replace. Rejected: a large blind rename across about 40 files is where mistakes hide; moving group by group with the build and a page check in between is safer. shadcn's colour names (`--color-primary`, `--color-card`, `--color-border`, `--color-ring`) stay and are re-pointed at the new tokens so `components/ui/*` keep working.

**2. Dark only, no switch.** Remove `lib/theme.ts`, the theme script in `<head>`, the switch component and the `data-theme` custom variant; set `color-scheme: dark` so forms and scrollbars match. A saved "light" in a visitor's browser storage is simply never read. Alternative: keep a switch with an unfinished light variant. Rejected (Robin's recommendation in decision 0003: dark first, light later as its own change).

**3. Fonts: `next/font/local` with the two woff2 files copied from the design folder** into `apps/web/public/fonts/` (Space Grotesk variable, Geist Mono variable), `display: swap`. Both are SIL Open Font License (stated in `docs/architecture.md`; **[assumption]** until the licence text is read in the font files' own source, which a task does). The OFL text goes next to the files. Alternative: keep Google Fonts. Rejected: R-13 says self-hosted, and it removes an outside request.

**4. The glow is two layers of static gradients, no blur, no animation, and softer than the mockup.** The mockup's rays come from `repeating-conic-gradient` with 1 to 3 degree bands, which read as defined beams. Robin asked on 2026-12-15 for rays that resemble real light in water. Approach: keep the pool of light (radial gradient), and build the rays from conic gradients with smooth ramps (several stops rising and falling over 8 to 14 degrees instead of a hard-edged band), lower alpha (about 3 to 5 per cent), and a feathered mask at the sides and the bottom. Tuned by eye in the browser against the mockup, then Robin confirms on the preview. The element is a fixed pseudo-element on `body` behind everything (`z-index: -1`, `pointer-events: none`). Alternative: `filter: blur()` on a ray layer. Rejected for now: a large blurred fixed layer costs paint time on phones, and the mockup deliberately avoids it; revisit only if gradients cannot look soft enough.

**5. One small client component sets the fade and the progress.** It reads scroll position in a passive listener, batches with `requestAnimationFrame`, and writes one CSS variable (`--dive`, 0 to 1) on `<html>`. The glow's opacity and the progress line's fill both read that variable. It also writes the "reading N%" text, rounded, updated only when the whole number changes (so a screen reader is not flooded; the text is inside an element hidden from assistive technology, because the line is a visual aid, not content). It renders nothing visible under 75rem and does nothing on a page no taller than the screen. Without JavaScript the glow simply stays at full strength and the line is absent. Alternative: CSS scroll-driven animations. Rejected: browser support is uneven, and the percentage text needs script anyway.

**6. Lists, not tiles, one page group at a time.** `shark-card`, `fact-card`, `featured-shark` and the grids become list rows (`<ol>`/`<ul>` with a rule between rows, number marker in mono for ranked lists). Existing server components, queries, filters and links are kept; only markup and classes change. Photos are removed from list rows and cards, and the home page; they stay on the shark profile and **[assumption]** the Shark of the Month feature page (the mockup rule is "photos only on a shark's own profile page", and the Shark of the Month page is that shark's feature; Robin confirms). Credits stay directly under every photo that remains.

**7. Header and footer keep today's links.** The mockup's header has Explore, search and About, and its footer has "How shark journeys work"; those pages do not exist yet, so linking to them would make dead links. They are added by the changes that create the pages. The header stays sticky (today's behaviour in the `site-chrome` spec; the mockup's header is not sticky, and this change does not alter behaviour that was not asked for).

**8. Contrast is checked by script, not by eye.** A small test (fast unit test, in keeping with the light-testing rule) computes the contrast ratio of each token pair that is used for text or control edges and fails below AA. This is a rule that is easy to get wrong when someone later tunes a colour. No browser test suite is added; the 360px and tap-target check is the existing headless script (`C:\tmp\next-upgrade-check\check360.mjs`), run by hand.

## Risks / Trade-offs

- **Big surface (every page).** → Work in page groups, each ending with the build passing and a look at 360px; the token swap lands first so the whole site is already legible in the new theme before layouts change. The change can be merged only when all groups pass.
- **No staging.** → The change touches no data, and Vercel's instant rollback restores the previous deployment. Robin looks at the pull request's local preview (screenshots and the dev server) before merge. Staging is finished before any change that touches the database.
- **Contrast failures in the mockup palette** (never checked). → The contrast test runs first; if a pair fails, the token is adjusted to the nearest passing value and the mockup's feel is checked by Robin.
- **Photos removed from lists** is a visible loss for readers who liked them. → Robin confirms before building; it is a one-file change per list to bring a small thumbnail back if he changes his mind.
- **Soft rays are subjective.** → Tuned in the browser; Robin's one stated preference is the target ("less defined, like real light in water").
- **Third-party UI (shadcn `button`, `sonner`, dialogs)** carry their own colour assumptions. → Re-pointed through the shadcn token names; each used component is opened once on its page.
- **Sign-in, join and account forms are the pages where a styling slip would hurt most.** → Their behaviour is not touched; a real sign-in and a real vote are tried locally at the end (they were not tried after the Next upgrade).

## Migration Plan

1. Build on branch `deep-theme`; no migration, seed or environment change.
2. CI (format, typecheck, lint, test, build) passes on the pull request.
3. Check locally at 360px and wide screen; Robin looks and gives his go-ahead.
4. Merge to `main` (with Robin's go-ahead); check the live pages: home, `/sharks`, a profile, `/facts`, `/quiz`, `/vote`, `/credits`, `/sign-in`, `robots.txt` (still allows indexing), `sitemap.xml`.
5. Rollback: promote the previous deployment in Vercel (or revert the merge commit). Nothing else needs undoing.

## Open Questions

- Resolved 2026-12-15: the Shark of the Month feature page keeps its photo (Robin).
- Exact glow strength and ray softness: built soft and feathered; Robin confirms on screen (task 5.5).
- The quiz stays one page of six questions (it works without JavaScript). The mockup's one-question-at-a-time stepper is not built; Robin to say if he wants it as its own change.

## Build notes

- **Next.js docs (task 1.1):** the bundled docs say a local font is loaded with `next/font/local`, its `src` is resolved relative to the file that calls it, and a CSS variable can be set with the `variable` option. No difference from the plan.
- **Font licences (task 1.2):** the design folder has no licence file next to the fonts, only a line in the mockup's credits page. The official licence texts were fetched from each font's public repository (Space Grotesk, Geist) and both are SIL Open Font License 1.1. They are stored with the fonts in `apps/web/public/fonts/`.
- **Contrast with the mockup palette (task 1.3):** every pair passes, so the mockup's colours are kept. Ratios: ink on page 15.7, ink on raised surface 13.3, muted text on page 9.1, muted on raised surface 7.7, glow on page 12.4, text on a glow button 12.0. The mockup's rule colour (`#25384a`) is only 1.6 to 1 against the page, which is fine for thin separators but too faint for the edge of a form control, so a separate `--color-edge` (`#5b7184`, 3.9 to 1 on the page, 3.5 on a surface) is added for control edges. `lib/contrast.test.ts` reads the tokens from `globals.css` and fails if any pair drops below AA.
- **Progress line width (task 2.3):** the line and its "reading N%" label appear from 86rem (1376px) wide, not 75rem. At 75rem the label would sit on top of the page text because the page is a centred 64rem column. Tailwind's own text sizes keep their usual values; the big heading sizes are new names (`text-heading`, `text-title`, `text-display`) so existing pages do not suddenly get huge type. Rays: three overlapping sets of soft bell-shaped bands (9, 13 and 22 degrees wide, at 17, 29 and 47 degree spacing, 4.5 to 7.5 per cent strength), compared against the mockup's 1 to 3 degree bands.
