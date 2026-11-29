# admin-management

## Purpose
Administrative control panel and CRUD operations.

## ADDED Requirements

### Requirement: Admin CRUD
The system SHALL allow admins to create, read, update and delete players, events, registrations, teams, challenges, sessions and announcements.

#### Scenario: Delete player
- **WHEN** an admin deletes a player
- **THEN** related registrations are handled and an audit log entry is created.

### Requirement: Walk-in registration
The system SHALL allow admins to create or find players by roll number and add them to events/sessions.

#### Scenario: Existing roll number
- **WHEN** a walk-in uses an existing roll number
- **THEN** the existing account is reused, not duplicated.

### Requirement: Announcements
The system SHALL allow admins to publish global and event-specific announcements visible to relevant players.

#### Scenario: Event announcement
- **WHEN** an admin publishes an event announcement
- **THEN** registered players see it on their dashboard.