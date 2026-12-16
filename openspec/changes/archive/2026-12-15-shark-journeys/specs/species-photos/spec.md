## ADDED Requirements

### Requirement: The credits page also names the journey data sources

The system SHALL list on the `/credits` page each journey data set the site is configured to use (without needing the database), naming the publisher, the species it covers, the licence, and a link to the dataset record.

#### Scenario: Reading the data credits

- **WHEN** a visitor opens `/credits` and the site has a journey data set for a species
- **THEN** a section lists Fisheries and Oceans Canada as the source for that species, with the licence and a link to the dataset record

#### Scenario: No journey data sets

- **WHEN** the site has no journey data sets
- **THEN** the credits page shows only the photo credits, as before
