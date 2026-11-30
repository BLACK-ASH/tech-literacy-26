# Full Arena Ops Revision Design

**Status:** Recorded as the behavior contract for change `arena-ops-revision` on 2026-11-30. The user fixed the six-event lineup, required no schema migration in v1, chose polling over a realtime transport, required safe admin participant admission with audit, and asked for a live-operable admin control room plus a clear player waiting flow. This document is the source of truth for Tasks 2-12 of `docs/superpowers/plans/2026-11-30-full-arena-ops-revision.md`; later tasks implement against it and must not redefine it silently.

## Context

The 2026-11-30 debug pass read the admin and player arena surfaces and the Prisma schema. The findings that drive this design:

- `lib/event-seed-data.ts` and `EVENTS_DETAILS.md` fix six events — `code-rush`, `bug-hunt`, `tech-quiz-arena`, `keyboard-ninjas`, `ui-battle`, `lackathon` — but `app/admin/events/page.tsx` still renders Create Event and Delete controls, and `createEventAction`, `deleteEventAction`, `POST /api/admin/events`, and `DELETE /api/admin/events/[id]` still mutate `Event` rows. Nothing in the lineup requires a seventh event.
- `app/admin/sessions/page.tsx` is a flat card list. It computes `computeRemaining(session)` inline but offers no live view of who is waiting, who is active, who has finished, or who was terminated. `GET /api/admin/sessions/[id]` already returns participants and announcements, but has no defined payload shape and no consumer.
- `SessionParticipant.status` already carries the needed separation: `joined` is written on pass-code join, `active` on entering challenges and on non-terminal incidents, `finished` on voluntary exit, and `terminated` on reconnect timeout or the third incident. `warningsCount`, `lastSeenAt`, and `terminatedReason` already exist. No status column is needed.
- `SessionAnnouncement` has only `id`, `sessionId`, `message`, and `createdAt`. Admin manual announcements are written by `announceSessionAction` and `POST /api/admin/sessions/[id]/announce`. `GET /api/sessions/[id]` already returns the last 20 session announcements to a participant or admin. The write path for a start announcement and the player-side render path are missing; the read path is not.
- `GET /api/sessions/[id]` authorizes on `requireAdmin` equivalent role or participant membership and returns `403 Not a participant` otherwise. `GET /api/admin/sessions/[id]` uses `requireAdmin`. These authorization rules are reused, not replaced.
- `computeRemaining` in `lib/sessions.ts` already derives authoritative time from status, `startedAt`, `remainingSeconds`, and `durationSeconds`. The browser must not own the official timer.
- `Result.status` already uses `pending`, `reviewed`, and `published`; `publishSessionResultsAction` and `updateResultAction` set `publishedAt`. Player dashboard and leaderboard already filter on published results. Only labeling and admin visibility need work.
- `AuditLog` already records admin mutations through `lib/admin.ts`; additions can reuse the same helper.
- The arena already uses `SessionGuard` for heartbeat, incident, and `EXIT` confirmation. The redesign must not touch that behavior or the autosave, Monaco, run/submit, quiz, or typing flows.

The plan requires vertical slices, no schema migration, no GSAP additions, no dependency changes, no unrelated refactor, and no merge. The controller's pre-flight ledger requires exact decisions on edit fields, announcement scope/key/payload, monitor field names, participant-add rules, polling cadence, and live/final labeling before implementation begins.

## Goals / Non-Goals

**Goals:**

- One responsive admin control room per session with status, server-authoritative timer, pass code, session controls, waiting/live/finished/terminated tables, score and activity panel, and announcement composer/history.
- A player entry from dashboard and `/join`, plus a lobby that polls state and announcements and transitions into live play without manual refresh.
- A bounded, read-only monitor payload wired to the existing Prisma tables.
- Six fixed events with a small, explicit set of operational edits.
- Safe, audited admin participant admission before start and while live or paused.
- Clear provisional versus final versus published result states.

**Non-Goals:**

- No Prisma schema change, new column, unique constraint, or migration in v1.
- No event creation or deletion, and no reintroduction of those actions in later tasks.
- No new dependency, no GSAP or scroll animation, no change to game logic, scoring formulas, timers, autosave, Monaco, run/submit, quiz/typing, `SessionGuard`, or exit confirmation.
- No realtime transport (SSE/WebSocket), no automatic result publication, no merge, push, or publish.
- No invented event facts, times, venues, or scoring values.

## Decisions

### 1. Canonical events have one fixed identity and five safe edit fields

The six slugs are fixed: `code-rush`, `bug-hunt`, `tech-quiz-arena`, `keyboard-ninjas`, `ui-battle`, `lackathon`. Create/delete UI controls and API methods are removed. `createEventAction` and `deleteEventAction` are deleted, not replaced with silent stubs. `POST /api/admin/events` and `DELETE /api/admin/events/<id>` return HTTP `405` with `{ "error": "Event creation and deletion are disabled; the six canonical events are fixed" }`; `403` still takes precedence for non-admins and `404` still applies to unknown ids.

Writable fields: `registrationOpen`, `scheduleStart`, `scheduleEnd`, `venue`, `description`. Immutable: `slug`, `name`, `category`, `mode`, `participationType`, `durationMinutes`, `rules`, `instructions`, `prepDescription`, `published`. The immutable fields are canonical facts from `EVENTS_DETAILS.md` or settings that change public routing and competition behavior, so permitting edits would break the fixed-lineup contract. Accepted edits keep the existing `lockTeamsForEvent` call when registration closes and write `AuditLog` action `event.update`.

### 2. Auto start uses a session-scoped announcement with a deterministic primary key

The announcement is written to `SessionAnnouncement`, not the global `Announcement` table, because a start concerns one session's players, not every registrant of the event. The idempotency key is the existing string primary key, so no schema change is needed:

```
idempotencyKey = `start:${sessionId}:${eventSlug}`
message        = `Session started for ${event.name}`
```

The message is a plain string with no hidden marker; `createdAt` carries time. Creation happens inside the same `$transaction` that transitions `created`/`waiting` to `live`. A repeated start fails the existing status guard; two concurrent starts cause one `P2002` on the primary key and that transaction rolls back, leaving one live session and one announcement. Pause and resume create no automatic announcement; the manual composer covers those cases.

The announcement is exposed through the two existing GETs: `GET /api/sessions/<id>` (`announcements`, last 20, descending) for the player lobby, and `GET /api/admin/sessions/<id>` (`announcements` in the monitor payload) for the control room. `POST /api/admin/sessions/<id>/announce` remains the manual write path. Task 7 renders before Task 8 writes, against this contract.

### 3. Monitor payload names, sources, and bounds are fixed before UI work

`GET /api/admin/sessions/<id>` is redefined as the read-only monitor. Response:

```ts
type MonitorRow = {
  id: string;                  // SessionParticipant.id
  playerId: string;            // PlayerProfile.id
  playerName: string;
  rollNumber: string;
  status: string;              // joined|active|finished|terminated
  joinedAt: string;            // ISO
  lastSeenAt: string | null;   // ISO
  warningsCount: number;
  terminatedReason: string | null;
  score: number;
  progress: { completed: number; total: number };
};

type MonitorPayload = {
  session: {
    id: string; eventId: string; eventSlug: string; eventName: string;
    status: string; passCode: string;
    remainingSeconds: number;  // computeRemaining(session)
    startedAt: string | null; pausedAt: string | null; endedAt: string | null;
  };
  participants: {
    waiting: MonitorRow[];     // stored status "joined"
    active: MonitorRow[];      // stored status "active"
    finished: MonitorRow[];    // stored status "finished"
    terminated: MonitorRow[];  // stored status "terminated"
  };
  totals: {
    registered: number;        // active EventRegistration rows for the event
    joined: number;            // SessionParticipant rows for the session
    submissions: number;       // Submission rows for the session
    warned: number;            // participants with warningsCount > 0
  };
  announcements: Array<{ id: string; message: string; createdAt: string }>;
  activity: Array<{ id: string; at: string; kind: string; description: string }>;
  generatedAt: string;        // ISO snapshot instant
};
```

Sources are `Session`/`Event`, `SessionParticipant`/`PlayerProfile`, `EventRegistration`, `Submission`, `QuizAttempt`, `TypingAttempt`/`TypingPassage`, `Challenge`/`QuizQuestion`, `Result`, `SessionAnnouncement`, and `AuditLog`. No hidden test cases or unrelated private data are exposed.

`progress.completed` counts distinct terminal items: `Submission.completedAt` for `code-rush`/`bug-hunt`, `QuizAttempt` rows for `tech-quiz-arena`, `TypingAttempt.passageCompleted` for `keyboard-ninjas`. `progress.total` is the count of `Challenge`, `QuizQuestion`, or `TypingPassage` rows respectively, and `0` for the two offline events. `score` is `Result.totalScore` when present, otherwise `sum(Submission.scoreDelta) + sum(QuizAttempt.score)`; typing has no numeric score field in v1, so it contributes progress only.

`activity.kind` is one of `submission`, `quiz`, `typing`, `announcement`, `join`, `termination`, `audit`, with `at` from the source timestamp and a short human-readable `description`. The endpoint is `GET`-only, admin-only, performs no writes, and caps rows at 200 per bucket, 20 announcements, and 20 activity items. No existing client consumes the old GET shape, so it can be replaced without compatibility work. Writes go to the dedicated `POST /api/admin/sessions/<id>/participants` route.

Polling was chosen over SSE/WebSocket because the requirement is bounded operator visibility from existing tables; a 5000 ms interval avoids a new transport dependency and connection lifecycle while keeping staleness acceptable.

### 4. Participant admission is admin-only, identity-aware, and audited

`POST /api/admin/sessions/<id>/participants` accepts `{ rollNumber, fullName?, year? }` and calls `requireAdmin`. There is no bulk add. Eligibility is checked server-side:

1. A `PlayerProfile` with an active `EventRegistration` for the session's event is eligible.
2. A known player without an active registration is eligible only when `fullName` is supplied as an explicit walk-in; the active registration is created or reactivated first.
3. An unknown `rollNumber` is admitted only with `fullName`; the existing walk-in `User`/`PlayerProfile` pattern is reused (`walkIn: true`, `emailVerified: true`, reuse by roll number), followed by an active registration.
4. Everything else is rejected.

Rejections: `400` for missing or malformed identity, `403` with `{ "error": "Not registered for this event", "code": "NOT_REGISTERED" }` for an identified unregistered player without explicit walk-in data, `404` for an unknown session, `409` with `SESSION_ENDED` for an ended session. A `created` or `waiting` session creates status `joined`; `live` or `paused` creates status `active`. A duplicate `(sessionId, playerId)` is idempotent: HTTP `200` with the existing row and `duplicate: true`, no second row, no second audit entry. Every successful create or reactivation writes `AuditLog` action `session.participant.add` with `{ sessionId, playerId, actorId, walkIn, status }`.

This keeps the invariant that every session participant has an active event registration and avoids collapsing registrations, session participants, and team members into one list.

### 5. Polling cadence, abort, and no overlapping requests

Both the control room and the lobby use a 5000 ms `setInterval`. Each hook stores an `AbortController` in a ref, aborts and clears the interval in `useEffect` cleanup on unmount or session-id change, and skips a tick while a request is pending. Polls are `GET`-only. Displayed countdowns are re-synced from `remainingSeconds` each poll; clients never write session time and never implement their own authoritative timer.

### 6. Provisional, final, and published are separate states

During `live` and `paused`, admin views label score and progress as provisional and derive them from `Submission`/`QuizAttempt`/`TypingAttempt` records. Stopping a session runs `computeSessionResults`, which creates `Result` rows; those scores are labeled final. Publication remains the existing explicit `publishSessionResultsAction` or a per-result status change to `published`, which sets `publishedAt`. No poll, start, pause, resume, or stop publishes results. Player dashboard and leaderboard continue to show only published results.

## Risks / Trade-offs

- Polling has up to 5 seconds of staleness; accepted for v1 because no realtime transport is approved.
- Using the announcement primary key as its idempotency key is unconventional but avoids a migration; a later schema change may introduce a dedicated key column.
- Concurrent walk-in creation for the same new roll number is resolved by the existing unique constraints and reuse-by-roll-number flow; the loser reuses the winner's profile.
- Typing has no numeric score field in v1, so the monitor shows progress but no provisional numeric score for `keyboard-ninjas`.
- Several plan tests are source-text assertions; they are acceptable only when they check behavior-bearing markers and are paired with runtime or helper assertions. A reviewer may still flag a vacuous test.
- Editing event `description` changes public detail copy; it is retained as a safe operational field but must be audited and used only with organizer intent.

## Migration Plan

No database migration. Implement in plan order: Task 1 contract, Task 2 fixed events, Tasks 3-5 control room and participant admission, Tasks 6-8 player entry and announcements, Tasks 9-11 admin tables and live results, Task 12 validation and documentation. Run focused checks while iterating; run the full test/lint/build/E2E/OpenSpec suite once before integration. Do not merge or publish.
