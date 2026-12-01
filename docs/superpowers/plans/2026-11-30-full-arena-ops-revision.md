# Full Arena Ops Revision Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current thin admin arena/session UX with a responsive, live-operable arena control system: fixed canonical events, proper filtered tables, separated participants, clear player entry/waiting flow, auto start announcements, live session monitoring, and usable challenges/scoring admin.

**Architecture:** Revise the existing Next.js App Router admin/player arena surfaces in vertical slices. Keep the Prisma schema unchanged in v1; build live monitoring from existing `Session`, `SessionParticipant`, `Submission`, `QuizAttempt`, `TypingAttempt`, `ParticipantDraft`, `Result`, and `AuditLog` records via polling endpoints. Add a dedicated admin session control-room page, a player session lobby/entry flow, and table-oriented admin CRUD views. Enforce the six canonical events as fixed configuration in UI/API while preserving DB rows and slugs.

**Tech Stack:** Next.js 16 App Router, React, TypeScript, Tailwind CSS 4, Prisma/PostgreSQL, Better Auth, existing `Card/Button/Input`, tsx node tests, Playwright/browser checks, OpenSpec spec-driven workflow.

**Spec:** Debug baseline gathered 2026-11-30 (this conversation + code exploration). Before implementation, create OpenSpec change `arena-ops-revision` (proposal, delta spec, design, tasks) and a design doc at `docs/superpowers/specs/2026-11-30-full-arena-ops-revision-design.md`. This plan is the implementation map after that design is approved.

## Global Constraints

- No schema migration in v1 unless approved in design; prefer aggregate queries over existing tables. Live monitor uses polling (no SSE/WebSocket required for v1).
- Events are fixed to the six canonical slugs from `lib/event-seed-data.ts` / `EVENTS_DETAILS.md`: `code-rush`, `bug-hunt`, `tech-quiz-arena`, `keyboard-ninjas`, `ui-battle`, `lackathon`. Admin UI/API must not create or delete events; limited safe edits only if explicitly kept in design.
- Participants are separate entities: event registrations, session participants/waiting room, and team members must not be collapsed into one mixed list.
- Admin session monitor must be responsive at 390px with no horizontal overflow for primary controls; dense tables may use contained horizontal scroll.
- Player entry must be obvious from dashboard and/or event flow; pass-code join remains supported.
- Session start creates a visible announcement (session and/or event scope as decided in design) and waiting players see state changes without manual refresh.
- Admin can add/admit participants before and during session only through explicit authorized flow; do not bypass registration/identity invariants silently.
- No GSAP/animation additions in arena ops screens. Preserve existing arena behavior: timers authoritative on server, autosave, Monaco, run/submit, quiz/typing, SessionGuard, exit confirmation.
- No merge, no unrelated refactor, no dependency changes unless required and approved.
- Every task includes verification evidence; do not claim tests passed unless run.

## Review Focus

- **Live session correctness** — start/pause/resume/extend/stop/timer-expiry behavior must not regress; polling must not create duplicate announcements or double-finalize results.
- **Participant identity boundaries** — session actions must operate on `SessionParticipant`/`PlayerProfile` correctly; admin-added participants must have clear registration/eligibility rules.
- **Authorization** — all new admin/session-monitor endpoints require admin; player lobby/announcements expose only data the player is allowed to see.
- **Mobile/responsive control room** — monitor, waiting room, and participant tables must remain operable at 390px; no hidden critical action.
- **Announcement delivery** — auto start announcement must be visible in player waiting/arena UI; avoid write-only session announcements.
- **No event-creation regression** — admin routes/UI must reject or omit event creation/deletion while preserving canonical event management needed for ops.

---

## Slice 1: OpenSpec + Fixed Events + Admin IA

### Task 1: Create OpenSpec change and design doc

**Files:**
- Create: `openspec/changes/arena-ops-revision/.openspec.yaml`
- Create: `openspec/changes/arena-ops-revision/proposal.md`
- Create: `openspec/changes/arena-ops-revision/specs/arena-ops/spec.md`
- Create: `openspec/changes/arena-ops-revision/design.md`
- Create: `openspec/changes/arena-ops-revision/tasks.md`
- Create: `docs/superpowers/specs/2026-11-30-full-arena-ops-revision-design.md`

**Interfaces:**
- Produces: approved behavior contract for session control room, player entry/waiting, announcements, fixed events, participant separation, and admin tables.

- [ ] **Step 1: Write failing/absent artifact check**

Run: `openspec status --change arena-ops-revision --json`
Expected: change missing/not ready before artifacts exist.

- [ ] **Step 2: Author proposal/spec/design/tasks**

Capture grounded debug findings, user constraints, v1 polling/aggregate decision, participant-add rules, and non-goals. Include scenarios for fixed events, player join/waiting, auto start announcement, live monitor, and admin participant management.

- [ ] **Step 3: Validate**

Run: `openspec status --change arena-ops-revision --json && openspec instructions apply --change arena-ops-revision --json`
Expected: all artifacts done, apply ready.

- [ ] **Step 4: Commit**

```bash
git add openspec/changes/arena-ops-revision docs/superpowers/specs/2026-11-30-full-arena-ops-revision-design.md
git commit -m "docs: propose arena ops revision"
```

### Task 2: Lock events to canonical six

**Files:**
- Modify: `app/admin/events/page.tsx`
- Modify: `app/admin/actions.ts`
- Modify: `app/api/admin/events/route.ts`
- Modify: `app/api/admin/events/[id]/route.ts`
- Test: `tests/admin-events-fixed.test.ts`

**Interfaces:**
- Consumes: `lib/event-seed-data.ts` canonical slugs.
- Produces: no create/delete event UI/API; updates constrained to safe fields (registrationOpen/schedule/venue/description as design allows); canonical slug set preserved.

- [ ] **Step 1: Write failing test**

Create `tests/admin-events-fixed.test.ts` asserting admin events page has no "Create Event"/delete form markers, API route rejects POST with 405/400 as designed, and canonical slugs remain present.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-events-fixed.test.ts`
Expected: FAIL on current create/delete behavior.

- [ ] **Step 3: Implement fixed-event constraints**

Remove create/delete controls; constrain server actions/API handlers; keep event list/table for operational fields. Return clear errors for removed operations.

- [ ] **Step 4: Run verification**

Run: `npx tsx --test tests/admin-events-fixed.test.ts && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/admin/events/page.tsx app/admin/actions.ts app/api/admin/events/route.ts app/api/admin/events/[id]/route.ts tests/admin-events-fixed.test.ts
git commit -m "fix: lock admin events to canonical set"
```

## Slice 2: Session Control Room

### Task 3: Session monitor data API

**Files:**
- Modify: `app/api/admin/sessions/[id]/route.ts`
- Create: `app/api/admin/sessions/[id]/participants/route.ts` (if needed by design)
- Create: `lib/admin-session-monitor.ts`
- Test: `tests/admin-session-monitor.test.ts`

**Interfaces:**
- Produces: admin-only monitor payload with session state, computed remaining, waiting/active/finished/terminated participant rows, lastSeen, warnings, score/progress aggregates, recent announcements, and recent activity summary.

- [ ] **Step 1: Write failing test**

Test aggregates include participant status separation, warning count, lastSeen, submission/quiz/typing progress counts or scores available from existing tables, and admin authorization.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-session-monitor.test.ts`
Expected: FAIL because payload/helpers missing.

- [ ] **Step 3: Implement aggregate monitor helper**

Query existing tables; compute remaining with `computeRemaining`; do not expose sensitive fields; keep query bounded/paginated where needed.

- [ ] **Step 4: Run verification**

Run: `npx tsx --test tests/admin-session-monitor.test.ts && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/api/admin/sessions/[id]/route.ts app/api/admin/sessions/[id]/participants/route.ts lib/admin-session-monitor.ts tests/admin-session-monitor.test.ts
git commit -m "feat: add admin session monitor data"
```

### Task 4: Admin session control room UI

**Files:**
- Create: `app/admin/sessions/[id]/page.tsx`
- Create: `components/admin/session-control-room.tsx`
- Modify: `app/admin/sessions/page.tsx`
- Modify: `app/admin/actions.ts`
- Test: `tests/admin-session-control-room.test.ts`

**Interfaces:**
- Consumes: monitor API, existing session actions/APIs.
- Produces: responsive control room with status/timer/pass code, start/pause/resume/extend/stop controls, waiting-room table, live participants table, activity/score panel, announcement composer/history.

- [ ] **Step 1: Write failing UI/source test**

Assert sessions list links to detail page; control room contains waiting and live participant sections, polling marker, and action controls; no create-event behavior.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-session-control-room.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement control room**

Use client polling (`setInterval`/fetch) with cleanup; render clear tables/cards; confirm stop with consequence summary; keep pass code copyable but not noisy.

- [ ] **Step 4: Run verification**

Run: `npx tsx --test tests/admin-session-control-room.test.ts && npm run lint && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/admin/sessions/[id]/page.tsx components/admin/session-control-room.tsx app/admin/sessions/page.tsx app/admin/actions.ts tests/admin-session-control-room.test.ts
git commit -m "feat: add admin session control room"
```

### Task 5: Add/manage participants before and during session

**Files:**
- Modify: `app/api/admin/registrations/route.ts` or create dedicated session participant admin endpoint
- Modify: `components/admin/session-control-room.tsx`
- Modify: `lib/admin-session-monitor.ts`
- Test: `tests/admin-session-participants.test.ts`

**Interfaces:**
- Produces: admin can add eligible registered/walk-in player to session before start and while live/paused as design allows; actions audited; UI shows result/errors.

- [ ] **Step 1: Write failing test**

Cover add-participant success, duplicate idempotency, ineligible/unregistered handling per design, and audit/log visibility.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-session-participants.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement participant management**

Use explicit server-side validation and audit logs. Do not expose bulk unsafe mutations. Separate waiting room from active participants in UI.

- [ ] **Step 4: Run verification**

Run: `npx tsx --test tests/admin-session-participants.test.ts && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/api/admin/registrations/route.ts app/api/admin/sessions components/admin/session-control-room.tsx lib/admin-session-monitor.ts tests/admin-session-participants.test.ts
git commit -m "feat: manage session participants from control room"
```

## Slice 3: Player Entry, Waiting Room, Announcements

### Task 6: Clear player arena entry

**Files:**
- Modify: `app/dashboard/page.tsx`
- Modify: `app/join/page.tsx`
- Modify: `components/public/nav-overlay.tsx` or relevant event/detail CTA components
- Test: `tests/player-arena-entry.test.ts`

**Interfaces:**
- Produces: visible "Join Arena"/active session entry from dashboard; join page handles auth/redirect clearly; pass-code flow remains.

- [ ] **Step 1: Write failing test**

Assert dashboard renders active/join arena entry for eligible players and join route has clear CTA/back path.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/player-arena-entry.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement entry points**

Add active session card / join form link; preserve event registration flow; avoid dead-end unauthenticated API error.

- [ ] **Step 4: Run verification**

Run: `npx tsx --test tests/player-arena-entry.test.ts && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/dashboard/page.tsx app/join/page.tsx components/public/nav-overlay.tsx tests/player-arena-entry.test.ts
git commit -m "feat: add clear player arena entry"
```

### Task 7: Waiting room poll + session announcements

**Files:**
- Modify: `app/arena/[sessionId]/page.tsx`
- Create: `components/arena-lobby.tsx`
- Modify: `app/api/sessions/[id]/route.ts`
- Modify: `components/session-guard.tsx` or new polling hook
- Test: `tests/arena-lobby.test.ts`

**Interfaces:**
- Produces: waiting/paused/ended states are explicit; lobby polls session state/announcements; player sees start/pause announcements and transitions to active arena without manual refresh.

- [ ] **Step 1: Write failing test**

Assert lobby renders announcements, polls endpoint, distinguishes paused from waiting, and has refresh-safe state.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/arena-lobby.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement lobby**

Client lobby polls bounded endpoint; on `live` transition navigate/refresh to arena; show recent session announcements and session status.

- [ ] **Step 4: Run verification**

Run: `npx tsx --test tests/arena-lobby.test.ts && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/arena/[sessionId]/page.tsx components/arena-lobby.tsx app/api/sessions/[id]/route.ts components/session-guard.tsx tests/arena-lobby.test.ts
git commit -m "feat: add live arena lobby and announcements"
```

### Task 8: Auto announcement on session start

**Files:**
- Modify: `app/admin/actions.ts`
- Modify: `app/api/admin/sessions/[id]/start/route.ts`
- Modify: `app/api/admin/sessions/[id]/resume/route.ts` (if design includes resume announcement)
- Test: `tests/session-start-announcement.test.ts`

**Interfaces:**
- Produces: starting a session creates a deterministic announcement record once; visible through session/player announcement UI.

- [ ] **Step 1: Write failing test**

Assert start creates announcement with event/session context and does not duplicate on repeated invalid calls.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/session-start-announcement.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement announcement creation**

Create announcement in same transaction/flow where practical; include clear message like "Session started for <event>". Avoid spam on pause/resume unless specified.

- [ ] **Step 4: Run verification**

Run: `npx tsx --test tests/session-start-announcement.test.ts && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/admin/actions.ts app/api/admin/sessions/[id]/start/route.ts app/api/admin/sessions/[id]/resume/route.ts tests/session-start-announcement.test.ts
git commit -m "feat: announce session start automatically"
```

## Slice 4: Admin Tables, Challenges, Scoring, Results

### Task 9: Registrations/participants table UX

**Files:**
- Modify: `app/admin/registrations/page.tsx`
- Modify: `app/admin/players/page.tsx`
- Create: `components/admin/data-table.tsx` (small shared table primitives, if useful)
- Test: `tests/admin-registration-tables.test.ts`

**Interfaces:**
- Produces: filterable/searchable/paginated tables; separate registrations vs players vs session participants views; no mixed mega-list.

- [ ] **Step 1: Write failing test**

Assert filter controls/table headers exist and participants/sessions are not conflated.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-registration-tables.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement tables**

Use server-side query params for filters/pagination; keep walk-in flow but place it in a clear panel.

- [ ] **Step 4: Run verification**

Run: `npx tsx --test tests/admin-registration-tables.test.ts && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/admin/registrations/page.tsx app/admin/players/page.tsx components/admin/data-table.tsx tests/admin-registration-tables.test.ts
git commit -m "feat: add filterable admin registration tables"
```

### Task 10: Challenges/scoring admin UX

**Files:**
- Modify: `app/admin/challenges/page.tsx`
- Modify: `app/admin/actions.ts`
- Modify: `app/api/admin/challenges/*` and related quiz/typing/scoring routes as needed
- Test: `tests/admin-challenges-ux.test.ts`

**Interfaces:**
- Produces: structured forms/edit flows, existing scoring config preloaded per event, JSON only as advanced fallback if retained; clear tables for challenges/questions/passages.

- [ ] **Step 1: Write failing test**

Assert scoring form loads selected event config, challenge/question/passage lists have table structure, and raw JSON is not the only input path.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-challenges-ux.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement UX improvements**

Add edit/update where missing; preload config; validate inputs; keep bulk import API compatibility if present.

- [ ] **Step 4: Run verification**

Run: `npx tsx --test tests/admin-challenges-ux.test.ts && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/admin/challenges/page.tsx app/admin/actions.ts app/api/admin tests/admin-challenges-ux.test.ts
git commit -m "feat: improve challenges and scoring admin UX"
```

### Task 11: Live results/activity visibility

**Files:**
- Modify: `app/admin/results/page.tsx`
- Modify: `components/admin/session-control-room.tsx`
- Modify: `lib/admin-session-monitor.ts`
- Test: `tests/admin-live-results.test.ts`

**Interfaces:**
- Produces: admin sees provisional/live participant scores/progress during session and finalized results after stop; published flow remains explicit.

- [ ] **Step 1: Write failing test**

Assert monitor/results views expose score/progress/status columns and do not require post-publish-only visibility for admin.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-live-results.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement aggregate visibility**

Use existing submission/attempt/result data; label provisional vs final; preserve manual result adjustments.

- [ ] **Step 4: Run verification**

Run: `npx tsx --test tests/admin-live-results.test.ts && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/admin/results/page.tsx components/admin/session-control-room.tsx lib/admin-session-monitor.ts tests/admin-live-results.test.ts
git commit -m "feat: surface live participant scores and activity"
```

## Slice 5: Validation, Docs, Evidence

### Task 12: End-to-end verification and docs

**Files:**
- Modify: `docs/runbook.md` (arena ops instructions)
- Modify: `openspec/changes/arena-ops-revision/tasks.md`
- Modify: `.superpowers/sdd/*/progress.md` if SDD ledger is used
- Test: existing + new tests

**Interfaces:**
- Produces: validated behavior, documented operator flow, recorded evidence.

- [ ] **Step 1: Run automated checks**

Run: `npm test && npm run lint && npm run build && npm run test:e2e`
Expected: all pass; record failures with exact output if any.

- [ ] **Step 2: Run OpenSpec validation**

Run: `openspec status --change arena-ops-revision --json && openspec instructions apply --change arena-ops-revision --json`
Expected: artifacts complete; apply instructions reflect remaining work.

- [ ] **Step 3: Manual/browser smoke checks**

Verify at 1440x900 and 390x844: admin creates session for fixed event, sees waiting room, adds participant, starts session, auto announcement visible, player joins from dashboard/join flow, waiting room transitions live, admin sees live status/score/activity, pause/resume/extend/stop behave, no console errors/horizontal overflow.

- [ ] **Step 4: Update docs and evidence**

Document pass-code/join flow, control-room flow, and known limitations (aggregate polling, no schema migration).

- [ ] **Step 5: Commit**

```bash
git add docs/runbook.md openspec/changes/arena-ops-revision/tasks.md
git commit -m "docs: record arena ops validation"
```

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-11-30-full-arena-ops-revision.md`. Please review the plan. Which execution approach would you prefer?

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, the way this harness runs work, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end. Runs well with a mid-tier session model, since the plan carries the design.

For this plan I recommend **Subagent-driven**, because it spans multiple independent admin/player surfaces with risky live-session behavior and auth boundaries where a per-task review catches regressions early. Does the plan capture what you want, and which approach should we use?
