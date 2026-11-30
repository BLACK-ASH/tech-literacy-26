# Proposal

## Why

Team events currently accept solo registrations, team management can land on a 404 page, and team creation/invitation does not provide a reliable unique player-name search. Invited players also appear to gain participation status before invitations are accepted and before a team reaches its minimum size. These defects make registration results ambiguous for players and event operators.

The outcome is that team events are registered only by complete teams, players can find and select unique teammates by display name, team management always resolves to a usable page, and participation eligibility remains blocked until acceptance and minimum team size requirements are met.

## What Changes

- Block solo/individual registration for events classified as team events.
- Require a team registration to reference a valid team before it is accepted.
- Fix the dashboard "manage team" destination so it no longer returns 404.
- Provide player-name search during team creation/invitation and prevent selecting the same player more than once.
- Allow registration while invitations are pending, but keep the team and its members ineligible for arena participation until every required member has accepted and the configured minimum team size is reached.
- Show the player's team name and a compact team summary on the team event detail page, during team creation, and in the dashboard team/registration sections.
- Show team names instead of individual player names in the public registration roster for team events.
- Add automated tests covering these registration, visibility, roster, and eligibility rules.

Non-goals: changing the public event's editorial copy, changing authentication, changing scoring, enabling live arena operations, or redesigning team management beyond making its existing destination reachable and showing team identity/status.

## Capabilities

### New Capabilities

- `team-event-registration`: Governs team-only event registration, team membership selection, invitation state, and participation eligibility for team events.

### Modified Capabilities

None. No existing capability specs are present in this repository.

## Impact

- Event registration API and server-side event classification/validation.
- Dashboard registration controls and team management links.
- Team creation/invitation UI and player lookup by display name.
- Team eligibility helpers and arena/session participation gates.
- Prisma models and queries for events, registrations, teams, invitations, and participants.
- Automated tests under `tests/`.
