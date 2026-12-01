# Spec Delta

## Purpose

Lets an administrator inspect an individual final result, adjust its review fields, and publish or unpublish it explicitly before release instead of relying only on a grouped list view.

## ADDED Requirements

### Requirement: Result details are reachable

The system SHALL link each final result in the admin results list to a dedicated details view for that result.

#### Scenario: Open one result from the results list

- **WHEN** an administrator selects a result's details link in the final results list
- **THEN** the system opens a details view for that exact result with the player, event, session, score, rank, timing, status, remarks, and publication state

#### Scenario: Open an unknown result

- **WHEN** an administrator requests a details view for a result id that does not exist
- **THEN** the system redirects to the admin results list without creating or modifying a result

### Requirement: Result details can be reviewed and saved

The system SHALL allow an administrator to save score, status, and remarks for one result from its details view while preserving the existing audit behavior.

#### Scenario: Save reviewed result fields

- **WHEN** an administrator submits valid score, status, and remarks on the result details view
- **THEN** the system updates only that result, records an audit entry, and shows the updated values on the details view

#### Scenario: Submit an invalid score or status

- **WHEN** an administrator submits a negative score or an unsupported status on the result details view
- **THEN** the system rejects the update and leaves the result unchanged

### Requirement: One result can be published or unpublished explicitly

The system SHALL allow an administrator to change the publication state of one result from its details view without changing other results in the session.

#### Scenario: Publish one result

- **WHEN** an administrator selects publish on an unpublished result details view
- **THEN** only that result becomes published with publication metadata and an audit entry, and other results in the session keep their prior state

#### Scenario: Unpublish one result

- **WHEN** an administrator selects unpublish on a published result details view
- **THEN** only that result returns to a non-published review state with publication metadata cleared and an audit entry, and other results in the session keep their prior state

### Requirement: Details view can refresh session results

The system SHALL allow an administrator to recompute the result rows for the result's session from the details view.

#### Scenario: Recompute from a result details view

- **WHEN** an administrator selects recompute on a result details view
- **THEN** the system recalculates result rows for that result's session using existing scoring rules and records an audit entry
