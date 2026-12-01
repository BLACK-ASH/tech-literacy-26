# Spec Delta

## Purpose

The admin arena and player arena entry become a live-operable control system over the existing Prisma records: six fixed events, a bounded admin monitor, safe participant admission, visible session announcements, explicit waiting/live states, and unambiguous provisional versus final results. No schema migration, animation, or dependency change is part of this capability.

## ADDED Requirements

### Requirement: Fixed canonical event set

The admin event surface SHALL expose only the six canonical slugs `code-rush`, `bug-hunt`, `tech-quiz-arena`, `keyboard-ninjas`, `ui-battle`, and `lackathon`. Event creation and event deletion SHALL NOT be available through any admin UI control, server action, or API method. `POST /api/admin/events` and `DELETE /api/admin/events/<id>` SHALL return HTTP `405` with an error body stating that the event lineup is fixed; authorization failures SHALL still return `403` before the method check.

#### Scenario: Admin opens the events page
- **WHEN** an administrator opens `/admin/events`
- **THEN** the page lists the six canonical events and contains no create-event form, create button, delete form, or delete button.

#### Scenario: Client attempts event creation or deletion
- **WHEN** a client sends `POST /api/admin/events` or `DELETE /api/admin/events/<id>` as an authenticated admin
- **THEN** the response is HTTP `405` with `{ "error": "Event creation and deletion are disabled; the six canonical events are fixed" }`, and no `Event` row is created or deleted.

### Requirement: Safe event edits only

For each canonical event, admin updates SHALL be limited to `registrationOpen`, `scheduleStart`, `scheduleEnd`, `venue`, and `description`. The fields `slug`, `name`, `category`, `mode`, `participationType`, `durationMinutes`, `rules`, `instructions`, `prepDescription`, and `published` SHALL NOT be writable by any admin update path in v1. Every accepted update SHALL be written to `AuditLog` with action `event.update`. Closing `registrationOpen` SHALL continue to lock teams through the existing `lockTeamsForEvent` behavior.

#### Scenario: Admin changes operating details
- **WHEN** an administrator saves a canonical event with a new venue, schedule, description, or registration state
- **THEN** only the five allowed fields change, the slug is unchanged, and an `AuditLog` row records the change.

#### Scenario: Admin attempts to rename or re-slug an event
- **WHEN** an administrator submits `slug`, `name`, `durationMinutes`, or `published` in an event update request
- **THEN** those fields are ignored or rejected with HTTP `400`, and the stored canonical values remain unchanged.

### Requirement: Admin session monitor payload

`GET /api/admin/sessions/<id>` SHALL return a JSON object with exactly the top-level keys `session`, `participants`, `totals`, `announcements`, `activity`, and `generatedAt`. `session` SHALL contain `id`, `eventId`, `eventSlug`, `eventName`, `status`, `passCode`, `remainingSeconds`, `startedAt`, `pausedAt`, and `endedAt`. `remainingSeconds` SHALL be computed server-side by `computeRemaining` on every request and SHALL be the authoritative remaining time for clients.

`participants` SHALL contain four arrays named `waiting`, `active`, `finished`, and `terminated`. Each row SHALL contain `id`, `playerId`, `playerName`, `rollNumber`, `status`, `joinedAt`, `lastSeenAt`, `warningsCount`, `terminatedReason`, `score`, and `progress: { completed, total }`. Stored `SessionParticipant.status` values SHALL map as `joined` to `waiting`, `active` to `active`, `finished` to `finished`, and `terminated` to `terminated`; no row SHALL appear in more than one bucket. `totals` SHALL contain `registered`, `joined`, `submissions`, and `warned`.

`announcements` SHALL contain at most 20 rows of `{ id, message, createdAt }` ordered by `createdAt` descending. `activity` SHALL contain at most 20 rows of `{ id, at, kind, description }` ordered newest first.

#### Scenario: Admin polls a live session
- **WHEN** an administrator requests the monitor for a live session with joined, active, finished, and terminated participants
- **THEN** each participant appears in exactly one of the four buckets, `remainingSeconds` reflects server computation, and `totals.joined` equals the sum of the four bucket lengths.

#### Scenario: Monitor data is read-only and bounded
- **WHEN** an administrator polls the monitor repeatedly
- **THEN** the GET handler performs no writes, returns no more than 200 rows per participant bucket, 20 announcements, and 20 activity items, and `generatedAt` changes between polls.

### Requirement: Monitor data sources and provisional progress

The monitor SHALL derive its data only from existing records: `Session` and `Event` for session fields, `SessionParticipant` and `PlayerProfile` for rows, `EventRegistration` for `totals.registered`, `Submission` for `totals.submissions` and code/bug-hunt progress, `QuizAttempt` for quiz progress, `TypingAttempt` and `TypingPassage` for typing progress, `Result` for final score, `SessionAnnouncement` for announcements, and `AuditLog` for activity. `score` SHALL use `Result.totalScore` when a `Result` row exists and otherwise SHALL be a provisional sum of `Submission.scoreDelta` plus `QuizAttempt.score`. `progress.total` SHALL be the count of `Challenge` rows for `code-rush`/`bug-hunt`, `QuizQuestion` rows for `tech-quiz-arena`, `TypingPassage` rows for `keyboard-ninjas`, and `0` for `ui-battle`/`lackathon`.

#### Scenario: Live session has submissions but no results
- **WHEN** a participant has graded submissions during a live session
- **THEN** the monitor shows a provisional `score` derived from submissions and attempts and `progress.completed` counts distinct completed items, with no `Result` row created by the poll.

#### Scenario: Session has ended and results exist
- **WHEN** results have been computed after stop
- **THEN** the monitor shows `Result.totalScore` for each participant and labels that score as final in the UI.

### Requirement: Polling cadence and cleanup

Admin control-room and player lobby clients SHALL poll their session endpoints at a fixed 5000 ms interval while mounted. Each client SHALL cancel its interval and abort any in-flight `fetch` with `AbortController` on unmount, and SHALL NOT start a new request while a previous poll is still pending. Polling SHALL use `GET` requests only and SHALL NOT mutate session state.

#### Scenario: Control room unmounts during a poll
- **WHEN** an administrator navigates away while a poll is in flight
- **THEN** the interval is cleared, the request is aborted, and no state update is attempted on the unmounted component.

#### Scenario: Slow server response
- **WHEN** a poll takes longer than 5000 ms
- **THEN** the client skips the next tick instead of queueing overlapping requests.

### Requirement: Admin participant admission

Only authenticated administrators SHALL add participants to a session. The add endpoint `POST /api/admin/sessions/<id>/participants` SHALL accept `{ rollNumber, fullName?, year? }` and SHALL require either an existing `PlayerProfile` with an active `EventRegistration` for the session's event, or an explicit walk-in identity (`fullName` plus `rollNumber`) that creates or reuses a `PlayerProfile` and an active `EventRegistration` before adding the participant. A request for an identified player without an active registration and without explicit walk-in identity SHALL be rejected with HTTP `403` and `{ "error": "Not registered for this event", "code": "NOT_REGISTERED" }`. Every successful create or reactivation SHALL write an `AuditLog` row with action `session.participant.add`.

#### Scenario: Admin adds a registered player before start
- **WHEN** an administrator adds a player with an active registration to a `created` or `waiting` session
- **THEN** a `SessionParticipant` row is created with status `joined`, the player appears in the monitor's `waiting` bucket, and an audit row is written.

#### Scenario: Admin adds a participant while live or paused
- **WHEN** an administrator adds an eligible player while the session is `live` or `paused`
- **THEN** the participant is created with status `active` and appears in the `active` bucket, and an audit row is written.

#### Scenario: Duplicate add is idempotent
- **WHEN** an administrator adds a player who is already a participant in the session
- **THEN** the existing `SessionParticipant` row is returned with `duplicate: true`, no second row or audit entry is created, and the response is HTTP `200`.

#### Scenario: Unregistered player is rejected
- **WHEN** an administrator submits a known roll number with no active registration and supplies no walk-in `fullName`
- **THEN** the response is HTTP `403` with code `NOT_REGISTERED`, no participant is created, and no `SessionParticipant` mutation occurs.

#### Scenario: Explicit walk-in is admitted
- **WHEN** an administrator supplies a new roll number and `fullName` for a session
- **THEN** a walk-in `User`/`PlayerProfile` and an active `EventRegistration` are created or reused, a participant is added with the status appropriate to the session state, and the audit record identifies the actor and the player.

#### Scenario: Ended session rejects admission
- **WHEN** an administrator attempts to add a participant to an ended session
- **THEN** the response is HTTP `409` with code `SESSION_ENDED` and no participant is created.

### Requirement: Automatic session start announcement

Starting a session for the first time SHALL create exactly one `SessionAnnouncement` with scope limited to that session. The announcement SHALL use the deterministic idempotency key `start:<sessionId>:<eventSlug>` as the `SessionAnnouncement.id` and SHALL have the message `Session started for <event name>`. No schema column, unique constraint, or migration SHALL be added for this key. Pause and resume SHALL NOT create additional automatic announcements.

#### Scenario: Admin starts a session
- **WHEN** a session in `created` or `waiting` is started
- **THEN** its status becomes `live`, `startedAt` is set, and one `SessionAnnouncement` with id `start:<sessionId>:<eventSlug>` and message `Session started for <event name>` exists.

#### Scenario: Repeated or concurrent start
- **WHEN** a start request is repeated after the session is already live, or two start requests race
- **THEN** no second announcement is created, the losing request fails without leaving a second live session, and the announcement count remains one.

#### Scenario: Announcement is visible to both roles
- **WHEN** the automatic announcement exists
- **THEN** `GET /api/sessions/<id>` returns it in `announcements` for an authorized participant and `GET /api/admin/sessions/<id>` returns it in `announcements` for an admin, and both UIs render it.

### Requirement: Player arena entry and lobby

The player dashboard SHALL provide a visible arena entry for each active or joinable registered session, and `/join` SHALL provide a pass-code form with an authenticated recovery path. An authenticated player who is a session participant SHALL see an arena lobby for `created`, `waiting`, `paused`, and `ended` sessions. The lobby SHALL poll `GET /api/sessions/<id>`, render `session.status` and recent `announcements`, and distinguish waiting from paused and ended states with distinct labels. On transition to `live`, the lobby SHALL enter the live arena without requiring a manual page refresh.

#### Scenario: Player starts from the dashboard
- **WHEN** a registered player with a joinable session opens `/dashboard`
- **THEN** an arena entry link is visible and leads to the join or arena flow for that session.

#### Scenario: Waiting player sees the start announcement
- **WHEN** an admin starts a session while a player is in the lobby
- **THEN** the next poll shows `status: live` and the automatic start announcement, and the client transitions into the live arena.

#### Scenario: Paused session is distinct
- **WHEN** a session is paused while a player waits
- **THEN** the lobby shows a paused label rather than a waiting label and does not enter the arena.

### Requirement: Live versus final result labeling

Admin live views SHALL label scores and progress derived from submissions or attempts as provisional while a session is `live` or `paused`. Scores from `Result` rows after stop SHALL be labeled final. Publication SHALL remain an explicit admin action through the existing publish action or per-result status change to `published`; no polling, stop, or automatic flow SHALL publish results. Player-facing dashboard and leaderboard SHALL continue to show only `Result` rows with status `published`.

#### Scenario: Admin monitors a live session
- **WHEN** an administrator opens the control room during a live session
- **THEN** score and progress columns are labeled provisional and no result is published by the monitor.

#### Scenario: Admin publishes results
- **WHEN** an administrator explicitly publishes a session's results after stop
- **THEN** result status becomes `published` and `publishedAt` is set, and only then do those results appear in the player dashboard and leaderboard.

### Requirement: Separate admin tables

Admin registrations, players, and session participants SHALL be presented as separate views. The registrations and players views SHALL provide filter and pagination controls through query parameters, and the session participant view SHALL use the four monitor buckets. A single mixed list SHALL NOT stand in for these entities. The walk-in creation form SHALL remain available but isolated in its own panel.

#### Scenario: Admin reviews registrations
- **WHEN** an administrator opens `/admin/registrations`
- **THEN** the page shows a registration table with filter controls and does not include session participants or team members in that table.

#### Scenario: Admin reviews a session roster
- **WHEN** an administrator opens the control room
- **THEN** waiting, active, finished, and terminated participants are shown in separate tables.

### Requirement: Challenges and scoring administration

The challenges admin SHALL present challenges, quiz questions, and typing passages in distinct tables. When an event is selected, the scoring form SHALL preload that event's existing `ScoringConfig`. Structured fields SHALL be the primary input path for scoring and challenge data; raw JSON input, where retained, SHALL be labeled as an advanced fallback and SHALL NOT be the only way to edit a config.

#### Scenario: Admin opens scoring for an event
- **WHEN** an administrator selects an event with an existing scoring config
- **THEN** the form displays its current values and saving updates that event's config through the existing validated action.

#### Scenario: Challenge lists are tables
- **WHEN** an administrator opens `/admin/challenges`
- **THEN** challenges, quiz questions, and typing passages appear in separate table structures with visible headers.

### Requirement: Authorization and responsive operation

Every new admin route and endpoint SHALL require `requireAdmin` and SHALL return `403` for non-admins. Every new player route and endpoint SHALL require an authenticated player and SHALL expose only that player's own participant data or the session data permitted by the existing session GET contract. All new admin and player arena screens SHALL remain operable at 390px width with no horizontal page overflow; dense tables MAY scroll inside their own panel. No GSAP, scroll-driven animation, entrance choreography, new dependency, or schema migration SHALL be introduced by this change.

#### Scenario: Player requests the admin monitor
- **WHEN** a player requests `GET /api/admin/sessions/<id>`
- **THEN** the response is HTTP `403` and no monitor data is returned.

#### Scenario: Player polls their session
- **WHEN** an authenticated player polls `GET /api/sessions/<id>` without being a participant
- **THEN** the response is HTTP `403` with `Not a participant`, as in the existing contract.

#### Scenario: Mobile operator uses the control room
- **WHEN** an administrator opens the control room at 390px
- **THEN** status, timer, participant tables, and primary session controls are reachable without horizontal page scrolling and no decorative animation runs.
