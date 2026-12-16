# shark-journeys Specification

## Purpose

Shows where tagged sharks have travelled, using openly licensed satellite-tag tracks from Fisheries and Oceans Canada, so visitors can see real journeys while being told clearly that they are past estimates and not live positions.

## Requirements

### Requirement: Species with journey data show a journeys map

The system SHALL show a journeys map on the profile page of each species that has stored journey data, drawing each tagged shark's estimated path and marking where each path starts and ends, and SHALL show nothing for a species that has none.

#### Scenario: A species with journey data

- **WHEN** a visitor opens the profile of a species that has journey data
- **THEN** a map of the tagged sharks' paths is shown, with each path's first and last position marked

#### Scenario: A species without journey data

- **WHEN** a visitor opens the profile of a species with no journey data
- **THEN** no map, heading or empty box is shown, and the page is the same as before

### Requirement: A visitor can pick one shark to see its path

The system SHALL draw all of a species' paths together in a quiet style, SHALL list the sharks by name under the map, and SHALL let a visitor pick one by tapping, clicking or using the keyboard, which draws that shark's path prominently, fades the others and marks its first and last position, with a way to return to all sharks.

#### Scenario: Picking a shark

- **WHEN** a visitor taps "Shark 3" in the list
- **THEN** Shark 3's path is drawn thick and in colour with its first and last positions marked, and the other paths are faded

#### Scenario: Going back

- **WHEN** a visitor taps "Show all" after picking a shark
- **THEN** every path is drawn evenly again

#### Scenario: Keyboard

- **WHEN** a visitor uses the keyboard on the list
- **THEN** they can move between sharks and pick one without a mouse, and the picked shark is announced

#### Scenario: Nothing picked yet

- **WHEN** the page first loads
- **THEN** all paths are shown and no single shark is emphasised

### Requirement: Journeys are described honestly as past, estimated routes

The system SHALL state beside the map that the paths are estimates made from tag data and are not live positions, SHALL give the number of sharks, the dates covered and the date of the most recent position loaded, and SHALL NOT use wording that suggests a shark is somewhere now.

#### Scenario: The summary line

- **WHEN** the map is shown
- **THEN** a line gives how many sharks are drawn, the first and last dates covered, and the date of the latest position

#### Scenario: Not live

- **WHEN** a visitor reads the text around the map
- **THEN** it says these are past journeys estimated from tags, not where the sharks are now

### Requirement: Visitors never contact outside services to see a map

The system SHALL draw the journeys from data stored in its own database and SHALL NOT make a visitor's browser request map tiles, data or scripts from the data publisher or any third-party map service.

#### Scenario: Viewing a map

- **WHEN** a visitor opens a profile with a journeys map
- **THEN** every request made for the map goes to Sharkly's own servers

### Requirement: The data publisher is credited

The system SHALL credit Fisheries and Oceans Canada under every journeys map, with the attribution wording its licence requires and links to the dataset record the tracks came from and to the licence, and SHALL NOT suggest that the publisher endorses Sharkly or use its logos.

#### Scenario: Credit under the map

- **WHEN** a journeys map is shown
- **THEN** a credit line under it names Fisheries and Oceans Canada, says "Contains information licensed under the Open Government Licence – Canada", and links to the dataset record and to the licence

#### Scenario: No implied endorsement

- **WHEN** a visitor reads the text and credit around a journeys map
- **THEN** nothing says or implies that Fisheries and Oceans Canada endorses Sharkly, and no DFO logo is shown

### Requirement: Journeys are readable without seeing the map

The system SHALL give the map a text description of what it shows, covering the area the paths span and the number of sharks, and SHALL make the list of sharks usable without seeing the map, so that a visitor who cannot see it still gets the main point.

#### Scenario: A screen reader

- **WHEN** a screen reader reaches the map
- **THEN** it reads a text description naming the species, the number of sharks and the region covered

### Requirement: The map works on a phone

The system SHALL fit the journeys map within a screen about 360px wide with no sideways scrolling, SHALL keep it tall enough to read, and SHALL keep any control on it at least 44px square.

#### Scenario: Phone width

- **WHEN** a profile with a journeys map is viewed at 360px wide
- **THEN** the map fits within the page, its text is readable and the page does not scroll sideways

### Requirement: Journey data is loaded only from checked, licensed sources

The system SHALL keep the list of journey datasets in the repository, each with its species, record link, licence and attribution wording, and SHALL refuse to load a dataset that has no record link, is not under the Open Government Licence - Canada, or contains a position with an impossible latitude or longitude.

#### Scenario: A dataset with no licence

- **WHEN** the content lists a journey dataset without a licence
- **THEN** loading is refused and the problem is named

#### Scenario: A bad position

- **WHEN** a downloaded file contains a latitude outside -90 to 90 or a longitude outside -180 to 180
- **THEN** loading is refused and the row is named, and nothing from that dataset is stored

#### Scenario: Loading twice

- **WHEN** the same dataset is loaded a second time
- **THEN** no position is duplicated, and positions added by the publisher since are included
