# Spec Delta

## Purpose

Defines the combined participant view in the admin session control room.

## ADDED Requirements

### Requirement: Control room lists every participant with score

The session control room SHALL render one table containing waiting, active, finished, and terminated participants, sorted by score descending then player name.

#### Scenario: A player finishes

- **WHEN** a participant's status becomes `finished`
- **THEN** they appear in the all-participants table with their score

#### Scenario: A player is terminated

- **WHEN** a participant's status becomes `terminated`
- **THEN** they remain visible in the all-participants table with their status and score

#### Scenario: Typing score is unavailable

- **WHEN** the session event is Keyboard Ninjas and no numeric score is present
- **THEN** the score cell shows a dash rather than an invented number
