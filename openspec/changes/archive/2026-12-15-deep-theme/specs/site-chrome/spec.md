## MODIFIED Requirements

### Requirement: Focus is clear and tidy

The system SHALL show a visible focus ring on every link, button and form control that is reached by keyboard, drawn as a 3px outline in the site's glow colour with a small gap around the control itself, with no outline shapes that include decorative elements.

#### Scenario: Logo focus

- **WHEN** the logo link is focused by keyboard
- **THEN** a 3px glow-coloured outline surrounds the logo and wordmark only

#### Scenario: Form control focus

- **WHEN** a text field or a select is focused by keyboard
- **THEN** the same 3px glow-coloured outline is visible around it
