# species-photos Specification

## Purpose

Shows each shark with a real photograph, and gives every photographer the credit their license requires.

## Requirements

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

### Requirement: Every photo is credited where it is shown in full

The system SHALL show a credit line under the photo on a species profile and on a featured shark, naming the photographer and the license, stating the image is from Wikimedia Commons, and linking to the image's page.

#### Scenario: Credit under a profile photo

- **WHEN** a visitor views a species profile whose photo is CC BY-SA
- **THEN** the credit line names the photographer and the license, and links to the image's page on Commons

#### Scenario: A public domain photo

- **WHEN** a photo is in the public domain
- **THEN** the credit line says so and still links to the image's page

### Requirement: A credits page lists every photo

The system SHALL provide a public page at `/credits` listing every species photo with its photographer, license, and links to the license and the image's page, and SHALL link to it from the footer of every public page.

#### Scenario: Reading the credits

- **WHEN** a visitor opens `/credits`
- **THEN** every photographed species is listed with its photographer, license and links

#### Scenario: Finding the credits

- **WHEN** a visitor looks at the footer of any public page
- **THEN** a link to the credits page is there

### Requirement: Photos load quickly and do not break the layout

The system SHALL load photos lazily below the first screen, SHALL keep the same picture shape whether a photo or the placeholder is shown so the page does not jump, and SHALL still read well on a phone about 360px wide.

#### Scenario: Phone width

- **WHEN** a list of species is viewed at 360px wide
- **THEN** the photos fit within the cards with no sideways scrolling

### Requirement: Photo choices are reviewable

The system SHALL keep the choice of photo, photographer, license and link for each species in the repository, and SHALL refuse to load a photo that has no photographer or no license.

#### Scenario: A photo with no license

- **WHEN** the content lists a photo without a license
- **THEN** loading the content is refused and the problem is named

### Requirement: The credits page also names the journey data sources

The system SHALL list on the `/credits` page each journey data set the site is configured to use (without needing the database), naming the publisher, the species it covers, the licence, and a link to the dataset record.

#### Scenario: Reading the data credits

- **WHEN** a visitor opens `/credits` and the site has a journey data set for a species
- **THEN** a section lists Fisheries and Oceans Canada as the source for that species, with the licence and a link to the dataset record

#### Scenario: No journey data sets

- **WHEN** the site has no journey data sets
- **THEN** the credits page shows only the photo credits, as before
