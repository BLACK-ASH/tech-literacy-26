# Spec Delta

## Purpose

Defines the three-round arena format, per-session content selection, starter/faulty code, and the player-level finish behavior.

## ADDED Requirements

### Requirement: Every arena presents three rounds

Each arena session SHALL present exactly three rounds with increasing difficulty and points, and SHALL NOT show the same round's content as another round.

#### Scenario: Code and debug arenas show three rounds

- **WHEN** a player enters a live Code Rush or Bug Hunt session
- **THEN** the arena shows three rounds, each with three challenges
- **AND** later rounds use higher difficulty and higher points than earlier rounds

#### Scenario: Quiz arena shows three rounds

- **WHEN** a player enters a live Tech Quiz Arena session
- **THEN** the arena shows three rounds with fifteen questions each
- **AND** later rounds award more points per question than earlier rounds

#### Scenario: Typing arena shows three rounds

- **WHEN** a player enters a live Keyboard Ninjas session
- **THEN** the arena shows three rounds with one passage each
- **AND** the third-round passage is longer than the first-round passage

### Requirement: Round content is selected deterministically per session

The system SHALL select each session's round content from the static fixture pools using the session id, so reloading a session shows the same content while different sessions can receive different content.

#### Scenario: The same session reloads

- **WHEN** a player reloads an arena session that already loaded its rounds
- **THEN** the same items appear in the same order for that session

#### Scenario: Two sessions share a pool

- **WHEN** two different session ids draw from the same static pool
- **THEN** selection uses each session id independently and does not require a random value stored on the session

#### Scenario: A pool is smaller than the round size

- **WHEN** a round pool contains fewer items than the configured round size
- **THEN** the round contains every available item for that round and does not invent placeholder content

### Requirement: Code Rush loads a starter function

Every Code Rush challenge SHALL provide an initial JavaScript function for the player to complete, and the arena SHALL load it into the editor when the player has no saved draft for that challenge.

#### Scenario: Player opens a fresh Code Rush challenge

- **WHEN** a Code Rush challenge has no saved draft for the player
- **THEN** the editor contains the challenge's starter function

#### Scenario: Player returns to a challenge

- **WHEN** a Code Rush challenge has a saved draft for the player
- **THEN** the editor restores the saved draft instead of the starter function

### Requirement: Bug Hunt loads faulty code

Every Bug Hunt challenge SHALL provide intentionally faulty JavaScript that runs but fails at least one test, and the arena SHALL load it into the editor when the player has no saved draft for that challenge.

#### Scenario: Player opens a fresh Bug Hunt challenge

- **WHEN** a Bug Hunt challenge has no saved draft for the player
- **THEN** the editor contains the challenge's faulty code

#### Scenario: Faulty code is submitted unchanged

- **WHEN** a player submits the faulty code without changes
- **THEN** the server records a failing attempt against the challenge's tests

### Requirement: Finish Arena ends only the current player

The system SHALL provide a Finish Arena action that ends the current player's participation, finalizes an open quiz draft, computes that player's result, and leaves the session live for other participants.

#### Scenario: Player finishes after completing the arena

- **WHEN** a player has attempted every selected challenge, question, and passage and chooses Finish Arena
- **THEN** that participant's status becomes finished
- **AND** that participant's result is stored
- **AND** the session status remains live
- **AND** other participants remain active

#### Scenario: Player attempts to finish early

- **WHEN** a player has not attempted every selected item and chooses Finish Arena
- **THEN** the finish request is rejected with the remaining work listed
- **AND** the player's participation remains active

#### Scenario: Finish is retried or repeated

- **WHEN** a participant who is already finished calls Finish Arena
- **THEN** the request is rejected because participation has ended
- **AND** no second result is created
