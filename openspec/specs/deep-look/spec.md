# deep-look Specification

## Purpose

TBD - created by archiving change deep-theme. Update Purpose after archive.

## Requirements

### Requirement: One dark theme

The system SHALL show every page in a single dark theme: a near-black page, one glow colour for links, focus, the current item and active controls, warm off-white text, and muted grey for secondary text. The system SHALL NOT offer a light theme or a theme switch.

#### Scenario: Any page

- **WHEN** a visitor opens any page of the site
- **THEN** it is shown in the dark theme with the glow colour as the only accent colour

#### Scenario: Visitor's device prefers light

- **WHEN** a visitor's device is set to a light colour scheme
- **THEN** the site still shows the dark theme, and form controls and scrollbars are drawn dark to match

#### Scenario: Old saved choice

- **WHEN** a returning visitor had saved a light theme choice before this change
- **THEN** it is ignored and the dark theme is shown

### Requirement: Type is self-hosted and readable

The system SHALL set text in Space Grotesk and small labels and numbers in Geist Mono, both served from the site itself, SHALL NOT load fonts from another site, and SHALL show readable text in a system font while the fonts load.

#### Scenario: No outside font request

- **WHEN** any page loads
- **THEN** no request goes to a font service on another site

#### Scenario: Slow font

- **WHEN** a font file has not arrived yet
- **THEN** the text is already visible in a fallback font

### Requirement: Colours pass contrast

The system SHALL use text and control colours that meet WCAG AA contrast (at least 4.5 to 1 for normal text, 3 to 1 for large text, focus rings and the edges of controls) against the background they sit on, and SHALL NOT rely on colour alone to carry meaning.

#### Scenario: Body and muted text

- **WHEN** body text and muted text are checked against the page and surface colours
- **THEN** each pair meets the AA ratio

#### Scenario: Glow colour on the page and on a filled button

- **WHEN** link text in the glow colour is checked against the page, and button text against the glow-coloured button
- **THEN** both meet the AA ratio

#### Scenario: Status and verdicts

- **WHEN** a conservation status or a myth verdict is shown
- **THEN** it is given in words (and a symbol for verdicts), not by colour alone

### Requirement: Sunlight glow at the top

The system SHALL draw a soft glow of sunlight at the top of the page that fades out as the visitor scrolls down, SHALL draw its rays soft and feathered, not as sharp or sharply edged beams, SHALL draw it with static styling that never animates, and SHALL NOT use it to suggest a depth or label it as one.

#### Scenario: Top of page

- **WHEN** a page is at the top
- **THEN** a soft pool of light shows behind the header and the first heading, with faint soft-edged rays

#### Scenario: Scrolled down

- **WHEN** the visitor has scrolled a long way down a page
- **THEN** the glow has faded away

#### Scenario: Under the text

- **WHEN** the glow is drawn behind text
- **THEN** it does not hide, block or lower the contrast of any text or control, and does not take clicks

#### Scenario: Reduced motion

- **WHEN** a visitor's device is set to reduce motion
- **THEN** the glow does not move, and it changes only by the visitor's own scrolling

### Requirement: Reading-progress line on wide screens

The system SHALL show on wide screens a thin line at the left edge that fills as the visitor reads down the page, labelled "reading N%", SHALL NOT show it on phones and narrow screens, and SHALL NOT show metres, depth or any other unit.

#### Scenario: Reading down

- **WHEN** a visitor on a wide screen has scrolled halfway down a page
- **THEN** the line is about half filled and reads "reading 50%"

#### Scenario: Phone

- **WHEN** the page is viewed at 360px wide
- **THEN** no progress line is shown and nothing is pushed sideways

#### Scenario: Short page

- **WHEN** a page is not taller than the screen
- **THEN** no progress line is shown

### Requirement: Lists, not tiles

The system SHALL present collections (sharks, facts, Shark of the Month entries, vote candidates, size rows, compare rows) as ranked lists and rows separated by thin rules, SHALL NOT present them as grids of cards, and SHALL keep every existing filter, sort, count, link and choice working as before.

#### Scenario: All the sharks

- **WHEN** a visitor opens the page listing all the sharks
- **THEN** the sharks are shown as a list with the same filters, sorting and live count as before

#### Scenario: Nothing lost

- **WHEN** a visitor uses any existing page after the change
- **THEN** every function that worked before (quiz scoring, voting rules, search of facts, compare, sign-in, joining) works the same way

### Requirement: No decoration that moves or sparkles

The system SHALL NOT use sparkles, glitter, shimmer, shine, floating or drifting effects, tickers, or any animation that repeats forever, and SHALL limit motion to a one-off fade or a change the visitor starts, stopped completely when the device asks for reduced motion.

#### Scenario: Idle page

- **WHEN** a page sits open without being touched
- **THEN** nothing on it moves

#### Scenario: Reduced motion

- **WHEN** the device is set to reduce motion
- **THEN** no transitions or smooth scrolling run

### Requirement: Every page works on a phone

The system SHALL keep every page usable at 360px wide with no sideways scrolling, tap targets of at least 44px, one `h1` per page, a skip link, landmarks, and `lang="en"`.

#### Scenario: Phone width

- **WHEN** any existing page is viewed at 360px wide
- **THEN** nothing scrolls sideways and every link and button is at least 44px high and wide

#### Scenario: Home heading

- **WHEN** the home page is loaded
- **THEN** it has exactly one `h1`

#### Scenario: Skip link

- **WHEN** a keyboard user presses Tab on a page
- **THEN** the first stop is a visible "Skip to content" link that moves focus to the main content
