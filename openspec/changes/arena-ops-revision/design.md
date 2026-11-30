# Design

## Context

The 2026-11-30 debug pass established the baseline. `/admin/events` renders Create Event and Delete forms even though `lib/event-seed-data.ts` and `EVENTS_DETAILS.md` fix the lineup at six slugs. `/admin/sessions` is a flat card list; `GET /api/admin/sessions/<id>` already returns participants and announcements but has no monitor shape and no consumer. `SessionAnnouncement` has only `id`, `sessionId`, `message`, and `createdAt`; manual announcements can be written through `announceSessionAction` and `POST /api/admin/sessions/<id>/announce`, but nothing renders them on the player side. `GET /api/sessions/<id>` already returns the last 20 session announcements to an authorized participant, so the read path exists. `SessionParticipant.status` already distinguishes `joined`, `active`, `finished`, and `terminated`. `computeRemaining` already provides server-authoritative time. `Result.status` already distinguishes `pending`, `reviewed`, and `published`, and publication is already explicit.

The plan requires vertical slices, no schema migration in v1, no GSAP additions, no dependency changes, no unrelated refactor, and no merge. The controller's pre-flight ledger requires this design to settle canonical edit fields, announcement scope/key/payload, monitor field names, participant-add rules, polling cadence, and live/final labeling before implementation starts.

## Goals / Non-Goals

**Goals:**

- A responsive admin control room that operates a session from one page using existing records.
- A player entry and waiting flow that makes state and announcements visible without manual refresh.
- Six canonical events with only safe operational edits.
- Explicit separation of registrations, players, and session participants.
- Provisional versus final result labeling with publication still explicit.

**Non-Goals:**

- No Prisma schema migration, new column, or new unique constraint in v1.
- No event creation or deletion, and no reintroduction of those actions later in this change.
- No new dependency, no GSAP or decorative animation, no change to game logic, timers, autosave, Monaco, run/submit, quiz/typing, `SessionGuard`, or exit confirmation.
- No merge, push, or publish.
- No automatic result publication.

## Decisions

### 1. Fixed events and the exact safe edit set

The canonical slugs are fixed and are the identity of the lineup: `code-rush`, `bug-hunt`, `tech-quiz-arena`, `keyboard-ninjas`, `ui-battle`, `lackathon`. Create and delete controls are removed from `app/admin/events/page.tsx`; `createEventAction` and `deleteEventAction` are removed from `app/admin/actions.ts` rather than left as stubs. `POST /api/admin/events` and `DELETE /api/admin/events/<id>` return HTTP `405` with body `{ "error": "Event creation and deletion are disabled; the six canonical events are fixed" }`. Auth (`403`) is evaluated before the method check; unknown ids still return `404`.

The only writable fields are `registrationOpen`, `scheduleStart`, `scheduleEnd`, `venue`, and `description`. `slug`, `name`, `category`, `mode`, `participationType`, `durationMinutes`, `rules`, `instructions`, `prepDescription`, and `published` are immutable in v1 because they are canonical facts from `EVENTS_DETAILS.md` or affect public routing and game configuration. Attempts to write those fields are ignored or rejected with `400`; the stored value never changes. Accepted updates keep the existing `lockTeamsForEvent` side effect when `registrationOpen` becomes `false` and write `AuditLog` action `event.update`.

Alternative considered: allow all fields except slug. Rejected because editing duration or rules changes competition behavior outside this change's scope and would make the fixed-lineup contract meaningless.

### 2. Automatic start announcement: session scope, deterministic id, exact message

The announcement is session-scoped and stored in the existing `SessionAnnouncement` table. The deterministic idempotency key is the record's existing string primary key:

```
idempotencyKey = `start:${sessionId}:${eventSlug}`
message        = `Session started for ${event.name}`
```

No message prefix, timestamp text, JSON payload, extra column, unique constraint, or migration is added. `createdAt` supplies the time. The id is stable because it is derived from session id, event slug, and the literal start marker; writing the same key twice hits the existing primary key.

Implementation: inside the same `$transaction` that sets `status: "live"`, call `tx.sessionAnnouncement.create({ data: { id: idempotencyKey, sessionId, message } })`. A repeat call after the session is already live fails the existing status guard before reaching the create. Two concurrent starts that both pass the guard cause one create to fail with Prisma `P2002`; that transaction rolls back, leaving one live session and one announcement. `pause` and `resume` create no automatic announcement; admins use the existing manual composer for those.

Visibility contract:

- `GET /api/sessions/<id>` already returns `announcements` (last 20, `createdAt` desc) and remains the player source; the arena lobby renders them.
- `GET /api/admin/sessions/<id>` returns `announcements` in the monitor payload below; the control room renders them.
- `POST /api/admin/sessions/<id>/announce` remains the manual write path and is unchanged.

Alternative considered: use the global `Announcement` table with an event scope. Rejected because it would broadcast a per-session start to all players of that event and would require a separate deduplication field.

### 3. Admin monitor payload: exact field names and sources

`GET /api/admin/sessions/<id>` is redefined as the read-only monitor endpoint. Its response is:

```ts
type MonitorRow = {
  id: string;                 // SessionParticipant.id
  playerId: string;           // PlayerProfile.id
  playerName: string;
  rollNumber: string;
  status: string;             // stored status: joined|active|finished|terminated
  joinedAt: string;           // ISO
  lastSeenAt: string | null;  // ISO
  warningsCount: number;
  terminatedReason: string | null;
  score: number;
  progress: { completed: number; total: number };
};

type MonitorPayload = {
  session: {
    id: string;
    eventId: string;
    eventSlug: string;
    eventName: string;
    status: string;           // created|waiting|live|paused|ended
    passCode: string;
    remainingSeconds: number; // computeRemaining(session), server-authoritative
    startedAt: string | null;
    pausedAt: string | null;
    endedAt: string | null;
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
  announcements: Array<{ id: string; message: string; createdAt: string }>; // <= 20, desc
  activity: Array<{ id: string; at: string; kind: string; description: string }>; // <= 20, desc
  generatedAt: string;        // ISO instant of this snapshot
};
```

Sources: `Session`/`Event` for `session`; `SessionParticipant`/`PlayerProfile` for rows; `EventRegistration` for `totals.registered`; `Submission` for `totals.submissions`, code/bug-hunt progress and provisional score; `QuizAttempt` for quiz progress and provisional score; `TypingAttempt`/`TypingPassage` for typing progress; `Result` for final score; `SessionAnnouncement` for `announcements`; `AuditLog` for `activity`. `progress.completed` counts distinct graded items with a terminal record: a `Submission` with `completedAt` for `code-rush`/`bug-hunt`, a `QuizAttempt` row for `tech-quiz-arena`, and a `TypingAttempt` with `passageCompleted` for `keyboard-ninjas`. `progress.total` is the count of `Challenge`, `QuizQuestion`, or `TypingPassage` rows for the event respectively, and `0` for the two offline events. `score` is `Result.totalScore` when a `Result` row exists, otherwise `sum(Submission.scoreDelta) + sum(QuizAttempt.score)`; typing contributes progress but no numeric score field exists in v1.

`activity.kind` is one of `submission`, `quiz`, `typing`, `announcement`, `join`, `termination`, `audit`; `at` is the source row's timestamp and `description` is a short human-readable summary. No hidden test cases, judge credentials, or other participants' private data are included.

The endpoint is `GET`-only, admin-only, and bounded: at most 200 rows per participant bucket, 20 announcements, and 20 activity items. It performs no writes. No existing caller consumes this GET response, so the shape can be replaced without compatibility work. A dedicated `/api/admin/sessions/<id>/participants` route is used for writes instead of overloading the monitor GET.

Alternative considered: server-sent events or WebSockets. Rejected for v1 because polling over existing GET handlers satisfies the requirement without a new runtime dependency or connection lifecycle.

### 4. Participant-add rules

Write path: `POST /api/admin/sessions/<id>/participants`, admin-only via `requireAdmin`. Request body is `{ rollNumber: string, fullName?: string, year?: string }`. There is no bulk add.

Eligibility is evaluated server-side in this order:

1. Find `PlayerProfile` by `rollNumber`. If found and it has an active `EventRegistration` for the session's event, it is eligible.
2. If found but no active registration, accept only when `fullName` is supplied as an explicit walk-in; create or reactivate the active registration first.
3. If not found, accept only when `fullName` is supplied; create or reuse `User` (with `walkIn: true`, `emailVerified: true`) and `PlayerProfile`, then create the active registration. Reuse the existing walk-in behavior in `app/admin/actions.ts` rather than inventing a second identity model.
4. Otherwise reject.

Status on add: `created` or `waiting` session → `joined` (waiting room); `live` or `paused` → `active` so the player can participate immediately; `ended` → HTTP `409` with `{ "error": "Session has ended", "code": "SESSION_ENDED" }`. Errors: `400` for missing or malformed identity, `403` with `{ "error": "Not registered for this event", "code": "NOT_REGISTERED" }` for an identified unregistered player without explicit walk-in data, `404` for an unknown session.

Duplicate `SessionParticipant` for `(sessionId, playerId)` is idempotent: return HTTP `200` with the existing row and `duplicate: true`, create no row, and write no second audit entry. Every successful create or reactivation writes `AuditLog` with action `session.participant.add`, `entityType: "SessionParticipant"`, `entityId` = participant id, and payload `{ sessionId, playerId, actorId, walkIn, status }`.

Alternative considered: reuse `POST /api/admin/registrations` for session admission. Rejected because it only manages `EventRegistration`, not `SessionParticipant`, and Task 9 owns that page.

### 5. Polling cadence and client cleanup

Both the admin control room and the player lobby poll at a fixed 5000 ms interval using `setInterval`. Each hook keeps an `AbortController` in a ref, aborts and clears the interval in the `useEffect` cleanup on unmount or session-id change, and skips a tick while a request is pending (no overlapping fetches). Polls are `GET`-only; timers displayed by clients are re-synced from `remainingSeconds` on each poll and clients never write session time.

### 6. Live versus final results

While a session is `live` or `paused`, the control room labels `score` and `progress` as provisional and derives them from `Submission`/`QuizAttempt` records. After stop, `computeSessionResults` creates `Result` rows and the monitor reads `Result.totalScore` as final. Publication remains the existing explicit `publishSessionResultsAction` or a per-result status change to `published`, which sets `publishedAt`. No polling or automatic flow publishes. Player dashboard and leaderboard continue to filter on `status: "published"`.

## Dependencies and Ownership

- Task 1 owns all OpenSpec artifacts and the design doc; Tasks 2-12 consume this contract and must not redefine it silently.
- Task 2 owns fixed-event constraints in `app/admin/events/page.tsx`, `app/admin/actions.ts`, and `app/api/admin/events/**`. All later tasks must preserve them.
- Task 3 owns `lib/admin-session-monitor.ts` and `GET /api/admin/sessions/<id>`; Tasks 5 and 11 extend that payload additively only.
- Task 4 owns `app/admin/sessions/<id>/page.tsx` and `components/admin/session-control-room.tsx`; Tasks 5 and 11 make sequential additive edits and preserve polling cleanup and stop confirmation.
- Task 5 owns `POST /api/admin/sessions/<id>/participants`; Task 9 must not touch that route.
- Task 7 renders announcements against the Task 1 contract; Task 8 writes the automatic announcement. No new announcement field is introduced by either.
- Task 12 owns runbook and completion evidence; it may mark tasks complete but must not weaken acceptance criteria.
- Reviewer is distinct from owner for every task, as required by `CONTRIBUTING.md`.

Shared files: `app/admin/actions.ts` is edited by Tasks 2, 4, 8, and 10 strictly sequentially; each preserves the previous task's changes. `lib/admin-session-monitor.ts` is edited by Tasks 3, 5, and 11 sequentially with additive changes only. Contract changes require updating this design, the delta spec, and every affected task's verification criteria before implementation continues.

## Risks / Trade-offs

- Polling gives up to 5 seconds of staleness; accepted for v1 because no realtime transport is approved.
- Fixed primary key as the announcement idempotency key is unconventional but uses the existing schema; a future schema change may replace it with a dedicated key column.
- Explicit walk-in registration creation can duplicate profiles if two admins submit the same new roll number concurrently; the existing `@@unique` roll-number constraints and reuse-by-roll-number flow make the loser reuse the winner's profile.
- `score` for typing has no numeric field in v1; only progress is shown for typing until scoring configuration work provides one.
- Some plan tests are source-text assertions; they are acceptable only when paired with runtime or helper assertions and must not be vacuous.

## Migration Plan

No database migration. Implement in plan order: Task 1 contract, Task 2 fixed events, Tasks 3-5 control room and participant admission, Tasks 6-8 player entry and announcements, Tasks 9-11 admin tables and live results, Task 12 validation and documentation. Run each task's focused checks while iterating and the full test/lint/build/E2E/OpenSpec suite once before integration. Do not merge or publish.
