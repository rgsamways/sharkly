## 1. Prepare

- [x] 1.1 Read `apps/web/node_modules/next/dist/docs/` pages on fonts (`next/font/local`) and CSS before writing code; verify by noting in `design.md` anything that differs from the plan, or "no differences"
- [x] 1.2 Read the fonts' licence text in the design folder's font sources, copy `space-grotesk.woff2` and `geist-mono.woff2` and the OFL text into `apps/web/public/fonts/`; verify the files are present and the licence text names SIL OFL (if it does not, stop and ask Robin)
- [x] 1.3 Write the contrast test (`lib/contrast.test.ts`) over the token pairs and run it with the mockup palette; verify it runs, and record which pairs fail in `design.md`
- [x] 1.4 Run the 360px script on the current site and save the result (home `h1`, small tap targets by page) to `C:\tmp\deep-theme\before.json`; verify the file exists, so we can compare after

## 2. Theme foundation

- [x] 2.1 Put the new tokens, type scale, fonts and `color-scheme: dark` in `app/globals.css` and `app/layout.tsx`, keep short aliases for old names, re-point the shadcn colour names, and remove the theme script, switch and `data-theme` variant; verify `pnpm typecheck` and `pnpm build` pass and a page loads dark with the new fonts and no request to a font site (browser network tab)
- [x] 2.2 Adjust any token that fails the contrast test to the nearest passing value; verify the contrast test passes
- [x] 2.3 Add the sunlight glow (static, soft rays) and the progress-line client component; verify at the top of a page the glow shows with soft-edged rays, it fades when scrolled, the line shows only at 75rem and wider and reads "reading N%", and nothing animates when idle

## 3. Header, footer, shared pieces

- [x] 3.1 Restyle the header, menu, user menu and footer with today's links only; verify at 360px the menu button, logo and join button fit one row, the menu opens and closes (Escape, tap outside), the current page is marked, and every footer link is at least 44px
- [x] 3.2 Add the skip link and fix landmarks; verify Tab puts focus on "Skip to content" first and it moves focus to the main content
- [x] 3.3 Restyle buttons, links, form fields, the 3px glow focus ring, and the `components/ui` pieces that are used; verify every used component is opened once on its page and its focus ring is visible
- [x] 3.4 Delete the sparkle, glitter, shimmer, shine and lift code and `components/sparkle.tsx` and every use of them; verify `grep` finds none of them and the build passes

## 4. Pages, one group at a time

- [x] 4.1 Home: heading, Shark of the Month, "sharks we have met", fact of the day, vote and quiz prompts as rows, no photos, one `h1`; verify the page at 360px and wide, and that exactly one `h1` is in the browser's page
- [x] 4.2 All the sharks and the size lineup: list layout, same filters, sorting and live count, no photos in rows; verify filters and sort still work and the count updates
- [x] 4.3 Shark profile: Deep layout, photo with credit beneath, journeys map still shows its credit, status with its IUCN link, sources; verify the great white page (map and credit) and one species with no photo (done for the great white; every species on the site has a photo, so the restyled silhouette placeholder could not be seen)
- [x] 4.4 Shark of the Month, its archive and the quiz result: list layout, photos only on the monthly feature (if Robin keeps that); verify each loads
- [x] 4.5 Facts: list layout, topic filter, myth verdicts as word plus symbol, sources under each fact; verify the filter and the verdict wording
- [x] 4.6 Quiz and vote: quiz kept as one page of six questions (works without JavaScript; one-at-a-time stepper left for a later change, flagged to Robin) with the same scoring, vote list for members only; verify the scoring tie rule test still passes and a signed-out visitor still cannot vote
- [x] 4.7 Compare: two-shark compare restyled (three-way is a later change); verify two sharks compare as before
- [x] 4.8 Join, sign-in, forgot and reset password, account, delete account, goodbye, check-email: same fields and wording; verify at 360px each form works with the keyboard and shows errors clearly
- [x] 4.9 Credits, privacy, terms and the not-found page (the 404 page is new: Next had only its plain default); credits thumbnails removed; verify each page's text is unchanged (compare the visible text before and after)

## 5. Check

- [x] 5.1 Run `pnpm format:check` (or `npx prettier --check --end-of-line auto .`), `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build`; verify all pass
- [x] 5.2 Run the 360px script over every page and save `C:\tmp\deep-theme\after.json`; verify no sideways scrolling, one `h1` on every page, no tap target under 44px except inline text links in running text, and no console errors
- [x] 5.3 With Docker and the dev server (port 3500), try a real sign-in, a real vote and the quiz to the end with a test account on Robin's own address; verify each works end to end
- [x] 5.4 Check keyboard use on three pages (skip link, menu, filter, focus ring visible); verify focus never gets lost or hidden
- [x] 5.5 Show Robin screenshots at 360px and a wide screen (home, all the sharks, a profile, facts, vote) and the glow; verify he is happy with the glow softness and the photo change before any push

## 6. Release

- [x] 6.1 Push the branch and open a pull request (with Robin's go-ahead); verify CI passes
- [x] 6.2 Merge to `main` with Robin's go-ahead (no staging; no migration or data load); then open the live pages listed under Migration Plan; verify each loads in the new look, the Vercel deployment is the latest, and `robots.txt` still allows indexing
- [x] 6.3 Update `docs/roadmap.md`, `docs/handoff/latest.md` and `README.md` if its description of the look is out of date; archive the change in its own small pull request, which syncs the specs (new `deep-look`, `site-chrome` and `species-photos` updated, `sparkle-flair` removed)
