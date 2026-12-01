# Task 3: Session monitor data API — Implementation Plan

> **Goal:** Add the admin-only, read-only GET `/api/admin/sessions/[id]` monitor payload (`session`, `participants`, `totals`, `announcements`, `activity`, `generatedAt`) per the Task 1 design contract, with tests written first (TDD).

**Architecture:** `lib/admin-session-monitor.ts` exports `getAdminSessionMonitor(sessionId, db = prisma)` plus pure, testable helpers (`participantBucket`, `pickMonitorRow`, `computeParticipantAggregate`, `MONITOR_CAPS`). The route `app/api/admin/sessions/[id]/route.ts` GET handler guards with `requireAdmin()`, delegates to the helper, and returns 404 when the session is missing. PATCH/DELETE are left unchanged (pre-existing, used by admin pages). No schema migration, no new dependencies, queries bounded by `take` and per-bucket caps.

**Tech Stack:** Next.js 16 App Router, Prisma (existing tables only), `node:test`/`assert`, tsx.

**Spec:** `.superpowers/sdd/2026-11-30-full-arena-ops-revision/task-3-brief.md`; binding design from Task 1 (`arena-ops-revision` OpenSpec change).

**Global Constraints:** no schema migration; no new dependencies; no unrelated refactor; GET-only monitor; admin-only; bounded queries; caps 200/20/20; no sensitive fields.

**Review Focus:**
- `joined` DB status must map to the `waiting` bucket (row `status` = bucket).
- Row fields exactly `id, playerId, playerName, rollNumber, status, joinedAt, lastSeenAt, warningsCount, terminatedReason, score, progress`; no sensitive fields.
- `totals` exactly `registered, joined, submissions, warned`.
- Score: provisional (live/paused) from attempts/submissions; final (ended) from `Result.totalScore`; distinction visible via `session.status`.
- Caps enforced (200 per bucket, 20 announcements, 20 activity).
- `activity.kind` pinned sources; `announcements` from `SessionAnnouncement` take 20.
- Admin 403 guard and GET on the route (source assertion; no live DB available).

## Tasks

### Task 3.1: Write failing test `tests/admin-session-monitor.test.ts`
**Test:** `tests/admin-session-monitor.test.ts`
**Steps:**
- [ ] Write TDD test covering: helper export, bucket mapping (joined→waiting), exact row fields/no sensitive fields, provisional vs final score, progress completed/total, MONITOR_CAPS, `computeRemaining` integration, route source assertions (requireAdmin import, GET export, 403 guard, delegates to helper).
- [ ] Run `npx tsx --test tests/admin-session-monitor.test.ts` → expect RED (helper/route missing).

### Task 3.2: Implement `lib/admin-session-monitor.ts`
**Create:** `lib/admin-session-monitor.ts`
**Interfaces:**
- Consumes: Prisma tables (Session, SessionParticipant, SessionAnnouncement, Submission, QuizAttempt, TypingAttempt, Result, EventRegistration, AuditLog), `computeRemaining` from `lib/sessions`, scoring helpers from `lib/results`/`lib/quiz`.
- Produces: `getAdminSessionMonitor`, pure helpers, `MONITOR_CAPS`.
**Steps:**
- [ ] Implement pure helpers + bounded aggregate main function.
- [ ] Run test → GREEN.

### Task 3.3: Modify route GET handler
**Modify:** `app/api/admin/sessions/[id]/route.ts` (GET only)
**Steps:**
- [ ] Import `getAdminSessionMonitor`; GET returns full payload; 403 if not admin; 404 if missing; keep PATCH/DELETE.
- [ ] Run `npx tsx --test tests/admin-session-monitor.test.ts && npm run lint` → PASS.

### Task 3.4: Full suite + commit + report
**Steps:**
- [ ] Run `npm test` (full suite) → PASS.
- [ ] Commit only `app/api/admin/sessions/[id]/route.ts`, `lib/admin-session-monitor.ts`, `tests/admin-session-monitor.test.ts` with `feat: add admin session monitor data`.
- [ ] Self-review diff; write report to `.superpowers/sdd/2026-11-30-full-arena-ops-revision/task-3-report.md`.
