# page-speed Specification

## Purpose

TBD - created by archiving change fast-pages. Update Purpose after archive.

## Requirements

### Requirement: Content pages arrive complete

The system SHALL send the home page, every shark's profile, Shark of the Month, its archive and the quiz result pages with all of their content already in the first response, so a visitor never sees an empty area that fills in afterwards. These pages SHALL NOT need a database to show their main content.

#### Scenario: A shark's profile

- **WHEN** a visitor opens a shark's profile
- **THEN** the shark's name, summary, facts and sources are in the first response the server sends, not added to the page later

#### Scenario: The vote page

- **WHEN** anyone opens the vote page while a round is open
- **THEN** the heading and the three candidates are in the first response, and only the visitor's own parts (their vote button, the counts after they have voted, the invitation to join) load afterwards, without moving the candidates

#### Scenario: Database unavailable

- **WHEN** the database is down or slow and a visitor opens a shark's profile
- **THEN** the profile still shows in full, except for the journeys map on the few species that have one

### Requirement: Measured speed

The system SHALL have the page's own content (its heading and main text) in the very first chunk the server sends, on the home page, the sharks list, a shark's profile, facts, Shark of the Month and compare, measured from a normal connection with the same script before and after the change.

#### Scenario: Before and after

- **WHEN** the five pages are timed with the script before this change and again after it is live
- **THEN** both sets of times are written down, and on the live site the page's own heading and main text arrive together with the first byte on every one of the pages, with only hidden page data and the journeys map arriving later

#### Scenario: A filtered list

- **WHEN** a visitor opens the sharks list with a filter, such as a habitat
- **THEN** the page frame, heading and filter form are in the first response, and only the list of results may follow it

### Requirement: Freshness without a redeploy

The system SHALL keep the fact of the day and the current Shark of the Month correct without anyone redeploying the site, so that each is out of date by no more than one hour.

#### Scenario: A new month starts

- **WHEN** a new month begins and a shark is listed for it
- **THEN** the home page and Shark of the Month show the new shark within one hour, with no redeploy

#### Scenario: A new day starts

- **WHEN** a new day begins
- **THEN** the home page shows the new fact of the day within one hour

### Requirement: Content changes go live on deploy

The system SHALL show a change made to a shark, a fact or a featured month in the content files after the next deploy of `main`, with no separate data load into the production database.

#### Scenario: A fact is corrected

- **WHEN** a fact's wording is corrected in `content/facts.ts` and the change is merged to `main`
- **THEN** the corrected wording shows on the facts page and the home page after the deploy finishes, and no production data step is run

#### Scenario: A new shark is added

- **WHEN** a new shark is added to `content/species.ts` and merged to `main`
- **THEN** it appears in the sharks list, has its own profile page, and can be found by the filters after the deploy finishes
