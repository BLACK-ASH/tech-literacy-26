# Spec Delta

## Purpose

Defines table-based result review sorted by points.

## ADDED Requirements

### Requirement: Final results are shown in a table sorted by points

The admin results view SHALL render final results in a table and SHALL order rows by total score descending, then by rank.

#### Scenario: Admin reviews final results

- **WHEN** an admin opens the results review page
- **THEN** final results appear in a table with one row per result
- **AND** rows are ordered by points from highest to lowest

#### Scenario: Admin opens one result

- **WHEN** an admin opens a result's details page
- **THEN** the result fields are shown in a table rather than a definition-list card
- **AND** the session's other results are shown in a table sorted by points
