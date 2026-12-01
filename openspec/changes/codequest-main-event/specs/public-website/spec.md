## ADDED Requirements

### Requirement: Published CODEQUEST main event

The website SHALL publish a seventh main event with slug `codequest` and name `CODEQUEST — Tech Treasure Relay`, team participation, and an indoor computer-lab format. When the event is published, the homepage SHALL render an `event-codequest` section after `event-lackathon` and before `fun-events`. The events index SHALL include CODEQUEST in the seven-event program.

#### Scenario: Visitor opens the homepage with all events published

- **WHEN** a visitor loads `/`
- **THEN** the homepage includes `event-codequest` between `event-lackathon` and `fun-events`
- **AND** the fun section still contains no CODEQUEST text and no registration link.

#### Scenario: Published catalogue is empty

- **WHEN** no events are published
- **THEN** CODEQUEST and the six older event sections are absent
- **AND** the no-registration fun section still renders.

### Requirement: CODEQUEST registration and detail access

`/events/codequest` SHALL use the same detail shell pattern as Lackathon: registration controls when registration is open, a login prompt for unauthenticated visitors, a public roster showing player names only, event announcements, a back link, and a team-management link because participation includes teams.

#### Scenario: Unauthenticated visitor opens CODEQUEST

- **WHEN** an unauthenticated visitor loads `/events/codequest`
- **THEN** the page shows a login-to-register prompt and the same registration controls pattern as Lackathon.

#### Scenario: Registered team player opens CODEQUEST

- **WHEN** a registered team player loads `/events/codequest`
- **THEN** the page shows the public roster and a link to manage the team.

### Requirement: No invented CODEQUEST timing or rules

The website SHALL NOT present CODEQUEST's total duration, turn length or team-size limit as fixed facts. It SHALL display `Expected 30 min` as a static expectation label and SHALL NOT show a schedule slot or clock time.

#### Scenario: Visitor reads CODEQUEST duration

- **WHEN** the visitor reads the CODEQUEST homepage or detail facts
- **THEN** the duration text is `Expected 30 min`
- **AND** no reporting time or session clock is stated.

#### Scenario: Visitor reads CODEQUEST rules

- **WHEN** the visitor reads the CODEQUEST detail article
- **THEN** total duration, turn length and team-size limits are described as to be announced
- **AND** suggested scoring criteria are not presented as a fixed scoring formula.

### Requirement: Event details grounded in the source document

All seven event detail articles SHALL be sourced from `EVENTS_DETAILS.md` and SHALL NOT include implementation-only arena mechanics removed from that document.

#### Scenario: Visitor compares an event article with the source document

- **WHEN** the visitor reads any of the seven event detail articles
- **THEN** every stated fact is present in `EVENTS_DETAILS.md`
- **AND** no placeholder, invented venue, invented schedule slot or fixed scoring formula appears.
