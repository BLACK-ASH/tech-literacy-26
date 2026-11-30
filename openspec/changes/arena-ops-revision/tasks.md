# Tasks

Accountable owner for every task is controller session `ses_dd5cef331ffeAN1uCBt6moqCHg`. Implementation is delegated per task and recorded on each task line. A reviewer distinct from the owner validates each task before the next begins. Dependencies are strict unless stated otherwise. Contract changes require updating `design.md`, `specs/arena-ops/spec.md`, and every affected task's verification criteria before continuing.

## Slice 1: Contract and fixed events

- [ ] 1.1 Create OpenSpec change and design doc — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 1 subagent)
  - Depends on: none.
  - Affected files/modules: `openspec/changes/arena-ops-revision/.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md`, `specs/arena-ops/spec.md`, `docs/superpowers/specs/2026-11-30-full-arena-ops-revision-design.md`.
  - Verification criteria: `openspec status --change arena-ops-revision --json` and `openspec instructions apply --change arena-ops-revision --json` show all artifacts complete and apply ready; absent-artifact check is recorded before authoring; the six design rulings are explicit.
  - Testing and review: no product code is written; record command output verbatim in the task report and submit the artifacts for controller review.

- [ ] 1.2 Lock admin events to the canonical six — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 2 subagent)
  - Depends on: 1.1.
  - Affected files/modules: `app/admin/events/page.tsx`, `app/admin/actions.ts`, `app/api/admin/events/route.ts`, `app/api/admin/events/[id]/route.ts`, `tests/admin-events-fixed.test.ts`.
  - Verification criteria: no create/delete control or action remains; `POST /api/admin/events` and `DELETE /api/admin/events/<id>` return HTTP `405` with the exact error body from `design.md`; only `registrationOpen`, `scheduleStart`, `scheduleEnd`, `venue`, `description` are writable; the slugs `code-rush`, `bug-hunt`, `tech-quiz-arena`, `keyboard-ninjas`, `ui-battle`, `lackathon` all remain present; `npx tsx --test tests/admin-events-fixed.test.ts && npm run lint` passes.
  - Testing and review: write the failing test first and observe the failure; pair source markers with handler-level assertions; reviewer confirms no create/delete action was reintroduced as a stub.

## Slice 2: Session control room

- [ ] 2.1 Add the admin session monitor data API — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 3 subagent)
  - Depends on: 1.2 (shared `app/admin/actions.ts` sequencing only; monitor does not edit event actions).
  - Affected files/modules: `app/api/admin/sessions/[id]/route.ts`, `app/api/admin/sessions/[id]/participants/route.ts` (reserved for Task 5, not created here), `lib/admin-session-monitor.ts`, `tests/admin-session-monitor.test.ts`.
  - Verification criteria: GET returns the exact `MonitorPayload` shape from `design.md`; four non-overlapping participant buckets; `remainingSeconds` from `computeRemaining`; `totals`, `announcements`, `activity`, `generatedAt` populated from the specified tables; GET-only, admin-only, bounded at 200/20/20; `npx tsx --test tests/admin-session-monitor.test.ts && npm run lint` passes.
  - Testing and review: write the failing test first; reviewer checks field names against `design.md` and verifies no write occurs during a poll.

- [ ] 2.2 Build the admin session control room UI — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 4 subagent)
  - Depends on: 2.1.
  - Affected files/modules: `app/admin/sessions/[id]/page.tsx`, `components/admin/session-control-room.tsx`, `app/admin/sessions/page.tsx`, `app/admin/actions.ts`, `tests/admin-session-control-room.test.ts`.
  - Verification criteria: sessions list links to the detail page; control room shows status, server-authoritative timer, pass code, start/pause/resume/extend/stop controls, stop confirmation, waiting and live participant tables, and announcement composer/history; polling uses 5000 ms with abort/cleanup and no overlapping requests; `npx tsx --test tests/admin-session-control-room.test.ts && npm run lint && npm run build` passes.
  - Testing and review: source assertions must check behavior-bearing structure; reviewer verifies responsive 390px layout, polling cleanup, and no create-event behavior.

- [ ] 2.3 Add and manage session participants — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 5 subagent)
  - Depends on: 2.2.
  - Affected files/modules: `app/api/admin/sessions/[id]/participants/route.ts`, `components/admin/session-control-room.tsx`, `lib/admin-session-monitor.ts`, `tests/admin-session-participants.test.ts`.
  - Verification criteria: `POST /api/admin/sessions/<id>/participants` enforces admin-only access, registered-or-explicit-walk-in eligibility, `joined` before start and `active` while live/paused, `409 SESSION_ENDED` for ended sessions, `403 NOT_REGISTERED` for ineligible players, idempotent duplicate with `duplicate: true`, and `AuditLog` action `session.participant.add` for every successful add; `npx tsx --test tests/admin-session-participants.test.ts && npm run lint` passes.
  - Testing and review: write the failing test first; reviewer checks identity invariants and that the waiting/active buckets stay separate.

## Slice 3: Player entry, waiting room, announcements

- [ ] 3.1 Add clear player arena entry — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 6 subagent)
  - Depends on: 1.1.
  - Affected files/modules: `app/dashboard/page.tsx`, `app/join/page.tsx`, `components/public/nav-overlay.tsx` or relevant event/detail CTA components, `tests/player-arena-entry.test.ts`.
  - Verification criteria: dashboard shows an arena entry for active or joinable registered sessions; `/join` keeps pass-code join and has an authenticated recovery path; no dead-end unauthenticated API error; `npx tsx --test tests/player-arena-entry.test.ts && npm run lint` passes.
  - Testing and review: reviewer verifies event registration flow and existing auth redirects are unchanged.

- [ ] 3.2 Add the live arena lobby and session announcements — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 7 subagent)
  - Depends on: 3.1, 1.1 (announcement contract).
  - Affected files/modules: `app/arena/[sessionId]/page.tsx`, `components/arena-lobby.tsx`, `app/api/sessions/[id]/route.ts`, `components/session-guard.tsx` or a new polling hook, `tests/arena-lobby.test.ts`.
  - Verification criteria: created/waiting/paused/ended states are labeled distinctly; the lobby polls `GET /api/sessions/<id>` at 5000 ms with abort-on-unmount, renders `announcements`, and transitions on `live` without manual refresh; player authorization remains 401/403 as in the existing contract; `npx tsx --test tests/arena-lobby.test.ts && npm run lint` passes.
  - Testing and review: reviewer verifies the lobby does not change timer, autosave, `SessionGuard`, or exit behavior.

- [ ] 3.3 Announce session start automatically — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 8 subagent)
  - Depends on: 3.2, 1.2.
  - Affected files/modules: `app/admin/actions.ts`, `app/api/admin/sessions/[id]/start/route.ts`, `app/api/admin/sessions/[id]/resume/route.ts` only if resume behavior changes (design says it does not), `tests/session-start-announcement.test.ts`.
  - Verification criteria: first `created`/`waiting` to `live` transition creates exactly one `SessionAnnouncement` with id `start:<sessionId>:<eventSlug>` and message `Session started for <event name>`; repeat and concurrent starts cannot create a second announcement or second live session; pause/resume create none; both role endpoints expose it; `npx tsx --test tests/session-start-announcement.test.ts && npm run lint` passes.
  - Testing and review: reviewer verifies the idempotency key uses the existing primary key with no schema change and that failed starts leave state consistent.

## Slice 4: Admin tables, challenges, scoring, results

- [ ] 4.1 Add filterable registration and player tables — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 9 subagent)
  - Depends on: 2.3 (participant endpoint boundary).
  - Affected files/modules: `app/admin/registrations/page.tsx`, `app/admin/players/page.tsx`, `components/admin/data-table.tsx` (if needed), `tests/admin-registration-tables.test.ts`.
  - Verification criteria: registrations, players, and session participants are separate views; filter and pagination controls use query parameters; walk-in form is isolated in its own panel; the Task 5 session-participant endpoint is untouched; `npx tsx --test tests/admin-registration-tables.test.ts && npm run lint` passes.
  - Testing and review: reviewer checks no mixed mega-list and preserved walk-in behavior.

- [ ] 4.2 Improve challenges and scoring admin UX — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 10 subagent)
  - Depends on: 1.2.
  - Affected files/modules: `app/admin/challenges/page.tsx`, `app/admin/actions.ts`, only the API routes actually changed, `tests/admin-challenges-ux.test.ts`.
  - Verification criteria: challenge/question/passage lists have table headers; selecting an event preloads its `ScoringConfig`; structured fields are the primary input path with JSON only as an advanced fallback; bulk-import API compatibility is preserved; `npx tsx --test tests/admin-challenges-ux.test.ts && npm run lint` passes.
  - Testing and review: reviewer verifies the commit contains only files actually changed and no unrelated `app/api/admin` edits or reintroduced event create/delete.

- [ ] 4.3 Surface live scores, progress, and activity — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 11 subagent)
  - Depends on: 2.3, 2.2.
  - Affected files/modules: `app/admin/results/page.tsx`, `components/admin/session-control-room.tsx`, `lib/admin-session-monitor.ts`, `tests/admin-live-results.test.ts`.
  - Verification criteria: monitor and results views show provisional score/progress/status during live and paused sessions and final scores after stop; publication remains explicit through existing actions; manual adjustments are preserved; `npx tsx --test tests/admin-live-results.test.ts && npm run lint` passes.
  - Testing and review: reviewer verifies no polling path publishes results and that additions to the monitor payload are additive.

## Slice 5: Validation and documentation

- [ ] 5.1 Run end-to-end verification and record docs — Owner: controller session ses_dd5cef331ffeAN1uCBt6moqCHg (implementation delegated to Task 12 subagent)
  - Depends on: 4.1, 4.2, 4.3.
  - Affected files/modules: `docs/runbook.md`, `openspec/changes/arena-ops-revision/tasks.md`, `.superpowers/sdd/2026-11-30-full-arena-ops-revision/progress.md`, existing and new tests.
  - Verification criteria: `npm test && npm run lint && npm run build && npm run test:e2e` pass with exact output recorded; `openspec status --change arena-ops-revision --json && openspec instructions apply --change arena-ops-revision --json` report complete artifacts; browser smoke at 1440x900 and 390x844 covers session creation, waiting room, participant add, start announcement, player join, live transition, pause/resume/extend/stop, no console errors, and no horizontal overflow; any environment limitation is recorded verbatim rather than claimed as success; `git commit -m "docs: record arena ops validation"` includes only runbook and task/progress records.
  - Testing and review: reviewer confirms every task has attached evidence, no acceptance criterion was weakened, and no merge or publish occurred.

## Workflow follow-up

- Archive the change only after all tasks have recorded evidence and review findings are resolved.
- Merge into `dev` only after the controller explicitly chooses integration; this change does not merge or publish.
