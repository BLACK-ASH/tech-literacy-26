# Spec Delta

## Purpose

Defines admin-only CSV exports for event registrations and session results.

## ADDED Requirements

### Requirement: Registrations can be exported as CSV

The system SHALL provide an admin-only CSV export of event registrations that respects the selected event filter and contains player, roll number, email, event, status, and registration date.

#### Scenario: Admin exports registrations

- **WHEN** an authenticated admin requests the registration export
- **THEN** the response is a `text/csv` attachment
- **AND** each row contains the player name, roll number, email, event, status, and registration date

#### Scenario: Admin filters the export by event

- **WHEN** the export request includes an event id
- **THEN** the CSV contains only registrations for that event

#### Scenario: A non-admin requests the export

- **WHEN** a non-admin requests the registration export
- **THEN** the request is rejected and no registration data is returned

### Requirement: Results can be exported as CSV

The system SHALL provide an admin-only CSV export of session results that can be filtered by session and contains rank, player, roll number, event, session, score, time, status, publication state, and remarks.

#### Scenario: Admin exports results

- **WHEN** an authenticated admin requests the result export
- **THEN** the response is a `text/csv` attachment
- **AND** rows are ordered by rank and score
- **AND** each row contains the result's score, rank, status, and publication state

#### Scenario: Admin filters the export by session

- **WHEN** the export request includes a session id
- **THEN** the CSV contains only results for that session

### Requirement: CSV values are escaped safely

The system SHALL quote CSV fields containing commas, quotes, or newlines and SHALL prevent spreadsheet formula execution from untrusted values.

#### Scenario: A player name contains a comma or quote

- **WHEN** an exported value contains a comma, quote, or newline
- **THEN** the value is quoted and embedded quotes are doubled

#### Scenario: A player name starts with a formula character

- **WHEN** an exported value starts with `=`, `+`, `-`, or `@`
- **THEN** the exported value is prefixed with an apostrophe
