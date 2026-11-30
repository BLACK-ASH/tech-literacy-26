# Proposal

## Why

A debug pass on 2026-11-30 found the admin arena operations and player arena entry are thin and misleading. `/admin/events` still offers Create Event and Delete controls for a lineup that is fixed to six canonical events; `/admin/sessions` is a flat list of cards with no live control room, no waiting-room view, and no way to add a participant safely while a session runs; announcements are written by admins but are not surfaced in the player waiting flow; the player arena entry is only a bare pass-code field on `/join`, with no obvious link from the dashboard; results show a single status without distinguishing provisional live work from final and published results.

The current code already has the records needed to operate the arena (`Session`, `SessionParticipant`, `Submission`, `QuizAttempt`, `TypingAttempt`, `ParticipantDraft`, `Result`, `SessionAnnouncement`, `AuditLog`). What is missing is a coherent, authorized read and write surface over them. This change revises those surfaces as vertical slices without changing the database schema.

## What Changes

- Lock the event lineup to the six canonical slugs `code-rush`, `bug-hunt`, `tech-quiz-arena`, `keyboard-ninjas`, `ui-battle`, `lackathon`. Remove event create and delete from UI and API. Permit only the safe operational edits `registrationOpen`, `scheduleStart`, `scheduleEnd`, `venue`, and `description`; all other event fields are immutable in v1.
- Add an admin session control room at `/admin/sessions/<id>` with status, server-authoritative remaining time, pass code, start/pause/resume/extend/stop controls, a confirmation step for stop, and separate waiting / active / finished / terminated participant tables.
- Add a bounded, admin-only monitor payload built from existing tables. It exposes session state, computed remaining time, the four participant buckets, `lastSeenAt`, warning counts, score/progress aggregates, recent announcements, and a recent activity summary. Polling is GET-only.
- Add an admin-only endpoint to add an eligible registered player or an explicit walk-in to a session before start and while live or paused. Duplicate adds are idempotent; ineligible adds are rejected with a clear error; every successful add is written to `AuditLog`.
- Create exactly one session-scoped automatic announcement when a session first starts, using a deterministic idempotency key derived from session id, event slug, and the start marker. No new database constraint or migration.
- Give players an obvious arena entry from `/dashboard` and a clear pass-code join flow from `/join`. Replace the static waiting panel with a polling arena lobby that shows session state and recent session announcements and transitions to the live arena without a manual refresh.
- Separate admin registrations, players, and session participants into filterable table views. Improve challenges/scoring administration with the selected event's scoring config preloaded and structured inputs, keeping raw JSON as an advanced fallback.
- Distinguish provisional live scores/progress from final results after stop, and keep publication as an explicit admin action. Player-facing results and leaderboards continue to show only published results.
- Keep every new surface responsive at 390px with no horizontal page overflow, with contained scrolling allowed inside dense tables.

## Acceptance Criteria

- The admin events page contains no create or delete control, `POST /api/admin/events` and `DELETE /api/admin/events/<id>` return `405`, and all six canonical slugs remain queryable and editable only through the five safe fields.
- An admin can open a session control room, see a poll-updated monitor payload, start/pause/resume/extend/stop a session, and add a participant without leaving the page; stop always requires confirmation.
- The monitor payload contains the exact fields defined in `design.md`, is admin-only, is read-only, and caps participant rows, announcements, and activity.
- Starting a session produces one `SessionAnnouncement` with the deterministic idempotency key; repeated or concurrent start attempts do not produce a second announcement or a second live session.
- A registered player can reach the arena from the dashboard or by pass code, sees waiting / paused / ended states explicitly, and sees the start announcement before play begins.
- Admin registration, player, and session participant views are separate table views with filter controls; session participants are bucketed by status.
- Live scores and progress are labeled provisional; results become final only after stop and published only through the existing explicit publish action.
- All new routes and endpoints are authorized, lint clean, build clean, and verified with recorded test output. No schema migration, new dependency, or GSAP addition is introduced.

## Capabilities

### New Capabilities

- `arena-ops`: observable requirements for fixed canonical events, admin session control and monitoring, player arena entry and waiting, session announcements, participant separation and admission, and live-versus-final result labeling.

### Modified Capabilities

- None. `public-website` and `app-console` behavior from `landing-page-refresh` is preserved, not redefined.

## Impact

- Files: `app/admin/events/page.tsx`, `app/admin/sessions/page.tsx`, `app/admin/sessions/[id]/page.tsx`, `app/admin/registrations/page.tsx`, `app/admin/players/page.tsx`, `app/admin/challenges/page.tsx`, `app/admin/results/page.tsx`, `app/admin/actions.ts`, `app/api/admin/events/**`, `app/api/admin/sessions/**`, `app/dashboard/page.tsx`, `app/join/page.tsx`, `app/arena/[sessionId]/page.tsx`, `app/api/sessions/[id]/route.ts`, new `components/admin/**` and `components/arena-lobby.tsx`, new `lib/admin-session-monitor.ts`, tests, and documentation.
- External contracts: the monitor payload, the add-participant request/response, and the session announcement shape are defined in `design.md` before parallel implementation.
- Data: no schema change. Existing Prisma records remain the source of truth; the deterministic announcement key uses the existing `SessionAnnouncement.id` primary key.
- Compatibility: existing pass-code join, server-authoritative timer, autosave, Monaco, run/submit, quiz/typing, `SessionGuard`, exit confirmation, and explicit result publication all remain functional.
