# Spec Delta

## Purpose

Defines how team events accept registrations, how players choose teammates, and when a registered team becomes eligible to participate.

## ADDED Requirements

### Requirement: Team events accept only team registrations

For an event designated as a team event, the registration system SHALL reject any request that does not identify a valid team belonging to the registering player.

#### Scenario: Solo registration is rejected

- **WHEN** a registered user submits an individual registration for a team event
- **THEN** the request is rejected with a clear team-required error and no event registration is created

#### Scenario: Team registration is accepted

- **WHEN** a registered user submits a registration for a team event with a team they belong to
- **THEN** the request is accepted and records the team on the event registration

### Requirement: Team membership selection is unique and searchable by display name

The team creation and invitation experience SHALL allow users to search available players by display name and SHALL prevent the same player from being selected more than once.

#### Scenario: Search by display name

- **WHEN** a user enters part or all of a player's display name
- **THEN** matching players are returned with a stable identifier and display name

#### Scenario: Duplicate teammate selection is prevented

- **WHEN** a user attempts to add a player who is already selected or already belongs to the team
- **THEN** the duplicate selection is rejected or excluded and the player appears only once

### Requirement: Team management destination is reachable

The dashboard SHALL provide a team management destination that resolves to an existing page for the user's team.

#### Scenario: Open manage team

- **WHEN** a registered user follows the manage-team action from the dashboard
- **THEN** the browser opens an existing team management page rather than a 404 response

### Requirement: Pending invitations allow registration but block participation

A player with a pending team invitation MAY complete event registration, but the system SHALL keep that player ineligible for participation until the invitation is accepted and the player's team meets the minimum team size.

#### Scenario: Register with pending invitations

- **WHEN** a team registers for an event while one or more invitations are pending
- **THEN** registration succeeds and the team remains marked ineligible for participation

#### Scenario: Participate with pending invitations

- **WHEN** a member of a team with pending required invitations attempts to join a live session
- **THEN** participation is blocked with an eligibility error

#### Scenario: Participate after minimum team size is reached

- **WHEN** a player has accepted their invitation and their team has at least the minimum team size of accepted members
- **THEN** that player is allowed to join the live session

### Requirement: Team identity and status are visible

Team event screens SHALL show the player's team name and a compact team summary wherever the player creates, reviews, or manages a team registration.

#### Scenario: Team event detail shows the player's team

- **WHEN** an authenticated player with a team views a team event detail page
- **THEN** the page shows their team name, leader, accepted members, pending invitations, and eligibility status

#### Scenario: Team creation explains the team being formed

- **WHEN** a player opens team creation for a team event
- **THEN** the form shows the team name field, the selected teammates, and the minimum/maximum team size rule

#### Scenario: Dashboard shows team identity and status

- **WHEN** a player opens the dashboard with a team registration or an existing team
- **THEN** the registration or team card shows the team name, leader, accepted members, pending invitations, and eligibility status

#### Scenario: Team event roster shows team names

- **WHEN** a player views the public registration roster for a team event
- **THEN** each team registration is listed by its team name instead of an individual player name, with one entry per team
