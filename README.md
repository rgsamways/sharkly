# Sharkly

A public site about sharks, with a Shark of the Month club, a species database, a fact library, accounts and newsletters.

## Run it

```
pnpm install
docker compose up -d                      # local Postgres on port 5452
cp .env.example apps/web/.env.local       # then fill in the secrets
pnpm --filter @sharkly/web db:migrate
pnpm dev                                  # http://localhost:3500
```

## Checks

`pnpm format:check && pnpm typecheck && pnpm lint && pnpm test && pnpm build` (the same as CI; no browser or database needed).

## How we plan work

Features are planned with [OpenSpec](https://github.com/Fission-AI/OpenSpec): `/opsx:propose "idea"`, then `/opsx:apply`, then `/opsx:archive`. Project context and conventions are in `openspec/config.yaml`.

## Mockups

Static page mockups are in `docs/design/mockups/` (open `index.html`).

## Accounts

Joining is free at `/join`; sign-in is at `/sign-in`. With no `RESEND_API_KEY` set, emails (confirm your email, sign-in link, password reset) are printed in the `pnpm dev` terminal instead of being sent, so you can copy the link from there.

## Species content

The sharks live in `apps/web/content/species.ts`: the text, sizes, sources and conservation statuses, plus the Shark of the Month schedule at the bottom. Edit that file in a pull request, then load it into a database with:

```
pnpm --filter @sharkly/web seed:content      # uses DATABASE_URL from apps/web/.env.local
```

It is safe to run more than once: species are matched by their slug and months by their month. It refuses to load an entry with no source link. New or changed database tables need `pnpm --filter @sharkly/web db:migrate` first.

Every conservation status, scientific name and assessment year was checked against the species' own IUCN Red List page. Species are reassessed over time, so run `pnpm --filter @sharkly/web check:iucn` now and then; it lists any species whose page no longer matches (it only reads).

## Facts

The shark facts and "myth or fact?" answers live in `apps/web/content/facts.ts`, each with its sources, and are loaded by the same `seed:content` command. The home page shows one fact a day, chosen by the Toronto date, from the entries that are not myths. Entries marked as medium confidence in comments there are worth a second look before search indexing is switched on.

## Quiz

"Which shark are you?" lives at `/quiz`. The questions and the eight results are in `apps/web/content/quiz.ts`; a unit test checks that every result is a real species and that every shark can be reached. It needs no database.

## Photos

Species photos come from Wikimedia Commons (public domain, CC BY, or CC BY-SA only) and are listed with their photographer and license in `apps/web/content/species-images.ts`; `seed:content` copies them onto the species rows and refuses a photo with no author or an unaccepted license. Credits show under the big photos and on `/credits`, which the footer links to. Photos load straight from Wikimedia's servers.

## Journeys

Species pages can show a map of tagged sharks' estimated routes, drawn from open satellite-tag data published by Fisheries and Oceans Canada under the Open Government Licence - Canada. The data sets are listed in `apps/web/content/journeys.ts` (species, record link, licence, and the credit line shown under every map). Load them into a database with:

```
pnpm --filter @sharkly/web seed:journeys                 # download, check, and store every data set
pnpm --filter @sharkly/web seed:journeys -- --dry-run    # download and check only; stores nothing
pnpm --filter @sharkly/web seed:journeys -- --only dfo-white-shark --file C:/tmp/maps.zip   # use a zip you downloaded yourself
```

It asks open.canada.ca for the record, refuses anything not under that licence, and refuses a whole data set if any position is bad (the file and line are named). Running it again replaces each shark's positions, so new data from the publisher comes in. Species must already be loaded (`seed:content` first). The maps are drawn from our own database as plain SVG, so visitors' browsers contact nothing else. They are past, estimated routes, not live positions; the newest white shark position published so far is from December 2025. The land outline is Natural Earth (public domain) in `content/land.ts`. To add a species, add an entry to `journeys.ts`; the map window is fitted to the sharks' range, but the bundled land outline only covers the western North Atlantic (longitude -100 to -30, latitude 12 to 60), so other regions need a wider outline first.

## Voting

Members vote on a future Shark of the Month at `/vote`. Rounds and candidates are in `apps/web/content/voting.ts`; the open round is the earliest whose month has not started. One vote per member per round is enforced by the database. When a round ends, add the winner to `featuredMonths` in `content/species.ts` by hand and run `seed:content`.

## Before going public

Done: `contactEmail` is `hello@sharkly.ca` (mail routes through Cloudflare Email Routing), and search indexing is on (`ALLOW_INDEXING`).

Still open:

- Read `/privacy` and `/terms`. They are plain-language drafts that describe what the site does today, not legal advice. Update them, and the date in `site.ts`, whenever a feature changes what is collected (the newsletter and payments are next).
- Read the facts and species pages, especially facts marked medium confidence in `content/facts.ts`; run `pnpm --filter @sharkly/web check:iucn` for a fresh status check.
- Newsletters stay blocked in production until `postalAddress` in `content/site.ts` is set.
- Move the Vercel project from the hobby plan to Pro before earning any money.

## Deleting an account

Members delete their own account from the account page: it emails a link to `/delete-account`, a page of ours with an explicit confirm button (opening the link never deletes anything), and removes the account, sign-in records and votes. The link is single-use and expires in an hour. Better Auth does the deleting; see `lib/auth.ts`.
