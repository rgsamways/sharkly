## MODIFIED Requirements

### Requirement: Species show a licensed photo

The system SHALL show a photo for each species that has one on that species' own profile page and on the Shark of the Month feature page, and SHALL NOT show photos on lists, cards, the home page, the archive, or the quiz result, and SHALL use only images that are public domain, CC BY, or CC BY-SA.

#### Scenario: A species with a photo

- **WHEN** a visitor opens the profile of a species that has a photo
- **THEN** the photo is shown with alternative text naming the species, and its credit sits directly beneath

#### Scenario: A list of sharks

- **WHEN** a visitor views the list of all the sharks, the home page, the archive or a quiz result
- **THEN** no photos are shown there, and each shark still links to its own page

#### Scenario: A species without a photo

- **WHEN** a species has no photo
- **THEN** its profile page shows the silhouette placeholder instead, as before
