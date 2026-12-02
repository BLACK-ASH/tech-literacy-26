# typing-round-flow Specification

## Purpose

Advance Keyboard Ninjas rounds when the player has typed the full passage, without trapping them on typos.

## Requirements

### Requirement: Round advances when the passage is fully typed

The typing arena SHALL submit the active round and advance to the next round as soon as the player has typed at least as many characters as the passage contains, regardless of typing errors.

#### Scenario: Player reaches the end with a typo

- **WHEN** the player has typed the same number of characters as the passage and at least one character differs
- **THEN** the round is submitted and the next round is shown

#### Scenario: Player reaches the end exactly

- **WHEN** the player has typed the passage exactly
- **THEN** the round is submitted, marked as passage-completed, and the next round is shown

#### Scenario: Final round ends

- **WHEN** the player completes the last round
- **THEN** the round is submitted and the arena sends its final submission automatically

### Requirement: Arena finalizes after the last round

The typing arena SHALL send the arena's final submission automatically once the last round's attempt is recorded, without requiring the player to click a separate control.

#### Scenario: Final submission succeeds

- **WHEN** the last round is submitted successfully and the arena completion check passes
- **THEN** the final submission is sent and the participant leaves the arena

#### Scenario: Arena work is still missing

- **WHEN** the automatic final submission is attempted before all required arena work is recorded
- **THEN** the arena reports the missing work and leaves participation unchanged

### Requirement: Errors affect accuracy, not progression

Typing errors SHALL be recorded in the submission metrics and SHALL NOT block round progression.

#### Scenario: Submission records errors

- **WHEN** a round advances after imperfect typing
- **THEN** the submission reports the errors and derived accuracy for that round
