# scoring-results

## Purpose
Scoring, result processing, review and publication.

## ADDED Requirements

### Requirement: Automatic scoring
The system SHALL calculate scores automatically according to configured rules for each event type.

#### Scenario: Code partial credit
- **WHEN** a submission passes some hidden tests
- **THEN** partial points are awarded.

### Requirement: Result review
Automatic results SHALL be stored as pending and require admin review before publication.

#### Scenario: Publish
- **WHEN** an admin publishes results
- **THEN** they become visible to players and public.

### Requirement: Leaderboards
Live leaderboard visibility SHALL be configurable per event; public identity SHALL be player name only.

#### Scenario: Leaderboard hidden
- **WHEN** leaderboard visibility is off
- **THEN** players cannot view live rankings.