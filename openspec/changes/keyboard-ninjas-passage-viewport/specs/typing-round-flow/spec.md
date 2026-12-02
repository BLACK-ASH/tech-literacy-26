# Spec Delta

## Purpose

Advance Keyboard Ninjas rounds when the player has typed the full passage, without trapping them on typos.

## ADDED Requirements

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
- **THEN** the arena shows the final summary instead of another round

### Requirement: Errors affect accuracy, not progression

Typing errors SHALL be recorded in the submission metrics and SHALL NOT block round progression.

#### Scenario: Submission records errors

- **WHEN** a round advances after imperfect typing
- **THEN** the submission reports the errors and derived accuracy for that round
