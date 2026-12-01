# Spec Delta

## Purpose

Makes Keyboard Ninjas a bounded three-round typing game with immediate feedback while keeping scoring and attempt persistence on the existing server endpoints.

## ADDED Requirements

### Requirement: Three bounded rounds are available

The system SHALL present the first three passages returned by the session's typing API as three numbered rounds and SHALL NOT invent passages when fewer than three exist.

#### Scenario: Three passages are available

- **WHEN** the typing API returns at least three passages for a session
- **THEN** the arena shows exactly three rounds using the first three passages in API order

#### Scenario: Fewer than three passages are available

- **WHEN** the typing API returns fewer than three passages for a session
- **THEN** the arena shows an unavailable state and does not create placeholder passages or start a round

### Requirement: Live per-character feedback is visible

The system SHALL compare the current typed text with the active passage and show correct, incorrect, current, and pending character states while the player types.

#### Scenario: Player types a correct prefix

- **WHEN** the player's typed text matches the beginning of the active passage
- **THEN** those characters are shown as correct and the next expected character is shown as current

#### Scenario: Player types an incorrect character

- **WHEN** the player's typed text differs from the active passage at a position
- **THEN** that character is shown as incorrect without changing the stored attempt

### Requirement: Round timing and metrics are visible

The system SHALL show elapsed time and live words-per-minute and accuracy during a round, then display the server-computed metrics after the attempt is accepted.

#### Scenario: Player starts typing a round

- **WHEN** the player enters the first character of a round
- **THEN** the arena starts that round's timer and updates elapsed time, live words-per-minute, and accuracy as typing continues

#### Scenario: Attempt is accepted

- **WHEN** the typing submission endpoint accepts a round
- **THEN** the arena displays the endpoint's words-per-minute and accuracy for that round

### Requirement: Rounds progress to a final summary

The system SHALL advance to the next round after an accepted submission and SHALL show a summary after the third accepted submission instead of starting another round automatically.

#### Scenario: First or second round is accepted

- **WHEN** the typing submission endpoint accepts round one or round two
- **THEN** the arena advances to the next round without resubmitting the finished round

#### Scenario: Third round is accepted

- **WHEN** the typing submission endpoint accepts round three
- **THEN** the arena shows a final summary of the three round results and keeps participation active

### Requirement: Typing drafts remain per passage

The system SHALL keep saving and restoring in-progress typed text using the existing per-passage draft endpoint.

#### Scenario: Player leaves and returns before submitting

- **WHEN** a player has typed text in a round and reloads the arena before submitting it
- **THEN** the arena restores that round's draft text for the same passage
