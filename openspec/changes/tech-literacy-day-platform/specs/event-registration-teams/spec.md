# event-registration-teams

## Purpose
Event registration, cancellation and Lackathon team management.

## ADDED Requirements

### Requirement: Automatic registration
The system SHALL create an event registration immediately when a player registers, prevent duplicate registrations, and allow cancellation while registration is open.

#### Scenario: Duplicate registration
- **WHEN** a player registers twice for the same event
- **THEN** the second request is rejected.

### Requirement: Admin registration changes
The system SHALL allow only admins to modify registrations after registration closes, including walk-in registration.

#### Scenario: Walk-in registration
- **WHEN** an admin adds a walk-in player
- **THEN** the player is added to the event/session without email verification.

### Requirement: Team management
The system SHALL support Lackathon teams of 2-4 members with leader invitations, accept/reject, removal before close, and lock after registration closes.

#### Scenario: Team too small at close
- **WHEN** registration closes and a team has fewer than 2 members
- **THEN** the team is marked invalid for competition.