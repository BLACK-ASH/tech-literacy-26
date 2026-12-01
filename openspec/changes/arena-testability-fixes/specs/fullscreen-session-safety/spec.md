# Spec Delta

## Purpose

Keeps players in control when a browser leaves fullscreen: exiting fullscreen is informational only, never a disciplinary event, and optional re-entry stays a user-initiated action.

## ADDED Requirements

### Requirement: Fullscreen exit is non-punitive

The system SHALL NOT report an incident, issue a warning, terminate participation, end a session, or change a player's status solely because the browser exits fullscreen. Other protected activity checks such as blur and document visibility remain in force.

#### Scenario: Player exits fullscreen during a live arena session

- **WHEN** a live arena detects that the document is no longer in fullscreen after having entered it
- **THEN** the system does not report an incident or terminate participation and the player can continue using the arena in normal windowed mode

#### Scenario: Player re-enters fullscreen

- **WHEN** the player uses the re-entry control after exiting fullscreen
- **THEN** the system requests fullscreen from that user gesture and keeps participation unchanged whether the request succeeds, is denied, or is unsupported

### Requirement: Fullscreen exit shows a re-entry prompt

The system SHALL show a clear notice when fullscreen is exited during an active arena session, with a user-initiated control to re-enter fullscreen and a way to continue without it.

#### Scenario: Fullscreen exit while participation is active

- **WHEN** fullscreen exits while the participant is still able to act
- **THEN** a notice explains that participation continues and offers an **Enter fullscreen** button plus an acknowledgment that dismisses the notice

#### Scenario: Fullscreen is denied or unsupported

- **WHEN** the player selects the re-entry control but the browser denies or does not support fullscreen
- **THEN** the system keeps the player in the arena and explains that testing can continue without fullscreen
