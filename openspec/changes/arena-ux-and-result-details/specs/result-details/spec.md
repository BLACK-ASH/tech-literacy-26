# Spec Delta

## Purpose

Defines result tables and per-result detail pages for players and admins.

## ADDED Requirements

### Requirement: Dashboard results are a table with detail links

The player dashboard SHALL render published results in a table with event, score, rank, status, publication date, and a Details link to a dedicated result page.

#### Scenario: Player has a published result

- **WHEN** the dashboard loads
- **THEN** the result appears as a table row with a Details link

#### Scenario: Player has no results

- **WHEN** no published results exist
- **THEN** the table area shows an empty state

### Requirement: Player result detail is protected

A result detail page SHALL be visible only to the player who owns the result and only when the result is published.

#### Scenario: Owner opens their result

- **WHEN** the player opens `/results/[id]` for their published result
- **THEN** the page shows summary and breakdown tables

#### Scenario: Another player opens the result

- **WHEN** the result belongs to a different player
- **THEN** access is denied

#### Scenario: Result is not published

- **WHEN** the result status is not `published`
- **THEN** the player cannot view it

### Requirement: Result detail shows a derived breakdown

Both player and admin result detail pages SHALL show a score-breakdown table derived from stored submissions and attempts, without adding new database fields.

#### Scenario: Code or debug result

- **WHEN** the result is for a code/debug session
- **THEN** the breakdown shows each challenge and its best stored score

#### Scenario: Quiz result

- **WHEN** the result is for a quiz session
- **THEN** the breakdown shows correct answers out of total questions

#### Scenario: Typing result

- **WHEN** the result is for a typing session
- **THEN** the breakdown shows best WPM and accuracy per passage
