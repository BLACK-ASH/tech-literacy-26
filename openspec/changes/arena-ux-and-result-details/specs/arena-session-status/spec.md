# Spec Delta

## Purpose

Defines the shared live session status polling and timer shown in every arena.

## ADDED Requirements

### Requirement: Arena clients show a live session timer

Every live arena client SHALL display a countdown derived from the server session state and SHALL update it by polling `/api/sessions/[id]` every five seconds without issuing `router.refresh()`.

#### Scenario: Timer starts from server time

- **WHEN** an arena client mounts with an initial remaining-seconds value from the server
- **THEN** it immediately renders that value as `M:SS`

#### Scenario: Timer follows session updates

- **WHEN** an admin extends or pauses a session
- **THEN** the next poll updates the displayed remaining time and session status

#### Scenario: Polls do not stack

- **WHEN** a poll is still in flight when the next interval fires
- **THEN** the hook skips that tick and aborts requests on unmount

### Requirement: Final submit is visible and enabled only when work is complete

Each arena SHALL show a `Final Submit` control; it SHALL be disabled with a remaining-work count until all selected work is complete, and enabled afterwards.

#### Scenario: Player still has work

- **WHEN** any selected challenge, question, or passage is incomplete
- **THEN** `Final Submit` is visible but disabled and shows the remaining count

#### Scenario: Player finishes all rounds

- **WHEN** all selected work is complete
- **THEN** `Final Submit` is enabled and uses the existing finish endpoint

#### Scenario: Quiz answer finalization is distinct

- **WHEN** the quiz client finalizes answers
- **THEN** its answer `Final Submit` stores the quiz attempt and the shared control finishes participation
