# TECH LITERACY DAY — Final Implementation Plan

> **Status:** Planning only. Finalized and implementation-ready. No application code, dependencies or services have been initialized.
> **Primary sources of truth (unchanged):** `EVENTS_DETAILS.md`, `ARENA.md`, `DESIGN.md`. (`EVENTS.md` is not present in the repository; `EVENTS_DETAILS.md` is treated as that source.)
> **Repository rules:** `AGENTS.md`, `CONTRIBUTING.md`, `openspec/config.yaml`.
> **Approval gate:** Implementation must not start until the decisions in Section 22 are approved.

---

## 1. Goal

Build one centralized web platform for TECH LITERACY DAY (2 December 2026) that:

1. Serves as the official public event website (GSAP-animated, dark-violet identity).
2. Provides authenticated player accounts, registration, teams and dashboards.
3. Provides an admin control panel for the full event lifecycle.
4. Runs four live digital competitions (Code Rush, Bug Hunt, Tech Quiz Arena, Keyboard Ninjas) through a shared Digital Session system.
5. Supports two offline competitions (UI Battle, Lackathon) with registration, announcements and schedule only.
6. Uses Monaco Editor + self-hosted Judge0 CE for Code Rush and Bug Hunt.
7. Provides automatic scoring, time tracking, anti-cheating, progress saving, reconnection, leaderboards and admin-reviewed result publication.

**Non-goals (explicitly out of scope):** Digital Escape Room; online design/development workspaces for UI Battle or Lackathon; player chat/messaging; separate judge/host accounts; complex custom event builder; native desktop app; OS-level lockdown through the website alone.

---

## 2. Global Constraints (copied verbatim from specs)

- Six events total; four digital, two offline. Digital Escape Room removed.
- Digital events duration: 30 minutes each. Lackathon: 1 day prep + 30-minute presentation.
- All digital participation is individual except Lackathon (individual or team of 2–4).
- Session creation never starts a competition automatically.
- Server is authoritative for session timing and status.
- Hidden coding test cases must never be exposed to players.
- Failed code submissions must affect scoring.
- Actual time taken must be recorded.
- Results must be reviewed before publication.
- Admin operations affecting sessions and scores must be recorded (audit log).
- Public leaderboards use player names, not full student names.
- UI Battle and Lackathon judging is manual and outside the Digital Arena.
- No automatic participant limit; registration open until admin closes it.
- One account per roll number; one registration per player per event.
- Email verification required before normal participation (walk-ins may bypass until later).
- Better Auth for authentication/session management.
- Monaco Editor + self-hosted Judge0 CE for code execution.
- Hosting: self-hosted on a home server or college PC running Linux (Section 18). No VPS/cloud/paid infra mandatory; no reverse proxy.

---

## 3. Scope Decisions Already Made (do not change)

| Decision | Source |
|---|---|
| Digital Escape Room removed | EVENTS_DETAILS.md, ARENA.md §2.2 |
| UI Battle / Lackathon offline (registration/announcements only) | ARENA.md §18 |
| Better Auth | ARENA.md §4.1 |
| Monaco + self-hosted Judge0 CE | ARENA.md §12.1 |
| Session lifecycle `Created → Waiting → Live → Paused → Live → Ended` | ARENA.md §8.4 |
| Anti-cheat escalation: warning → final warning → auto-submit+terminate on 3rd; 15s grace | ARENA.md §16 |
| Voluntary exit requires typing `EXIT` | ARENA.md §16.4 |
| Tech Quiz: MCQ only, all questions together, single final submission | ARENA.md §14 |
| Keyboard Ninjas: same passages in same order for all | ARENA.md §15.3 |
| Code Rush/Bug Hunt: Run (sample, no score) vs Submit (hidden, scored) | ARENA.md §10.3 |
| Results reviewed before publication | ARENA.md §20.8 |
| Live leaderboard visibility configurable per event | ARENA.md §21 |
| One admin permission level, multiple accounts | ARENA.md §20 |
| No chat/social features | ARENA.md §22 |
| Hosting: self-hosted Linux, no reverse proxy, Docker only for Judge0 | User decision (Section 18) |

---

## 4. Previously Open Items — Finalized

1. **Scoring formulas** — finalized in Section 13 (configurable per event with stated defaults). Approval: No (defaults applied; admin may change before event).
2. **Penalty values** — default 2 points per failed submission (configurable 0–20). Approval: No.
3. **Event start times, durations, venue details** — content data; admin-configurable fields; public site reads from DB. Approval: **Yes** (content).
4. **Question bank / challenge content** — operational task; admin authoring + bulk import (CSV and JSON). Approval: **Yes** (content).
5. **Supported programming languages** — admin-configurable subset of Judge0 languages; initial list proposed in Section 12.2. Approval: **Yes** (initial list).
6. **Email provider** — Resend (primary) with SMTP fallback. Approval: **Yes**.
7. **Hosting** — confirmed self-hosted Linux (Section 18). Approval: No (confirmed).
8. **Concurrency/load expectation** — plan for approximately 75 participants (≈50% of ~150 students). No formal stress or synthetic load testing; normal functional, integration, security and reliability testing plus a small real-world operational check. Approval: No.
9. **Judge0 resource limits** — finalized in Section 12.2. Approval: No.
10. **Reconnection grace beyond 15s for network drops** — finalized: 5-minute reconnect window (Section 14.2). Approval: No.
11. **Quiz auto-finalize rules** — on session end, auto-submit saved answers; unanswered = 0 (Section 11.4). Approval: No.
12. **Typing passage completion semantics** — finalized (Section 11.5). Approval: No.
13. **Team invitation expiry** — expire when registration closes; idempotent (Section 9.2). Approval: No.
14. **Admin account provisioning** — seed one admin from env on first boot; additional admins created by existing admins. Approval: No.
15. **Data retention / deletion policy** — retain all event data for 12 months after event; admin may hard-delete test data only before event. Approval: **Yes** (policy).
16. **Accessibility target** — WCAG 2.2 AA. Approval: No.

---

## 5. Technology Stack (Finalized)

| Layer | Choice | Rationale / Trade-off |
|---|---|---|
| Frontend framework | Next.js (App Router) + React + TypeScript | SSR/SSG for public SEO, API routes; Socket.io shares the same Node server/port. |
| Styling | Tailwind CSS + design tokens; shadcn/ui primitives | Fast, consistent with dark-violet theme; accessible primitives. |
| Animation | GSAP + ScrollTrigger (public site only) | Required by DESIGN.md; kept out of dashboard hot paths. |
| 3D hero | Three.js via React Three Fiber, lazy-loaded | For central hero object; bundle-size trade-off. **Approval: Yes** (may defer). |
| Auth | Better Auth (mandated) | Email/password + email verification; supports custom fields. |
| ORM | Prisma | Type-safe migrations. |
| Database | PostgreSQL 16 (native Linux, systemd) | Relational integrity; JSONB for flexible answers. |
| Cache / state | None (in-process) | Single Node process; session/timer state in memory, persisted to PostgreSQL at state changes and periodically. |
| Realtime | Socket.io on the same Node server/port as Next.js | Rooms, reconnection, fallbacks; single instance, no Redis adapter. |
| Code editor | Monaco Editor (`@monaco-editor/react`) | Mandated. |
| Code execution | Self-hosted Judge0 CE (isolated Docker) | Mandated; isolated sandbox. |
| Background work | In-process async (no queue service) | Direct Judge0 REST calls with timeouts and a simple in-process concurrency limit; result processing inline. |
| Email | Resend (primary) + SMTP fallback | Verification + announcements. **Approval: Yes.** |
| Validation | Zod | Shared client/server schemas. |
| Forms | React Hook Form | Performance. |
| Testing | Vitest, Playwright | Unit/integration, E2E; operational check on host (no load-testing infra). |
| Observability | Sentry (optional) + pino structured logs | Error tracking; no mandatory paid service. |
| Deployment | Self-hosted Linux, systemd, no reverse proxy (Section 18) | No mandatory paid/cloud infra. |
| CI/CD | GitHub Actions (build/test only; no direct host access) | Lint, test, build. |

---

## 6. High-Level Architecture

```
Browser (Public / Player / Admin)
  Next.js (SSR/CSR) + GSAP (public only) + Socket.io client
        │ HTTPS/HTTP REST + WSS/WS (same origin/port)
Application Server (single Node process: Next.js + Socket.io)
  Better Auth | REST API | Socket.io | Session/Timer authority | Scoring | Anti-cheat | Audit
        │                            │
   PostgreSQL                  Judge0 CE (Docker, isolated)
   (native)                    (internal only)
```

### 6.1 Module boundaries (likely file layout)

```
app/
  (public)/           # marketing site, events, schedule, results
  (auth)/             # login, register, verify-email
  (player)/dashboard/ # player platform
  (admin)/admin/      # admin panel
  api/                # REST route handlers
  arena/[sessionId]/  # digital arena shells per event type
components/
  ui/                 # shadcn primitives
  public/             # GSAP sections
  arena/              # shared arena chrome
  admin/
lib/
  auth/               # Better Auth config
  db/                 # Prisma client
  realtime/           # Socket.io server + events (same server)
  judge0/             # client + polling
  scoring/            # scoring engines
  validation/         # Zod schemas
prisma/
  schema.prisma
  seed.ts
tests/
```

### 6.2 Key invariants

- Server is authoritative for time and session state.
- All arena actions require an active authenticated session participant.
- Hidden test cases never leave the server; only aggregate pass/fail counts return.
- Submissions are idempotent via client-generated idempotency key.
- Scoring mutations are transactional.
- PostgreSQL and Judge0 are internal-only (not directly reachable by users). Redis is not used.

---

## 7. Authentication & Authorization

- Better Auth with email/password, mandatory email verification.
- Custom user fields: fullName, playerName, year (FY/SY/TY), rollNumber (unique), emailVerified, walkIn.
- Sessions: secure HTTP-only cookies, CSRF protection, expiry + refresh.
- Roles: `player` (default), `admin`. Seed one admin from env on first boot; additional admins created by existing admins.
- Walk-in accounts: admin-created, `emailVerified=false`, flagged `walkIn=true`; session-eligible immediately; prompted to verify later.
- Passwords never exposed to admins.
- Account update allowed for name/year; roll number immutable after creation.
- Rate limiting on auth endpoints (5 attempts/min/IP for login).

Authorization matrix:
- Public: read events, schedule, published results, announcements.
- Player: own profile, own registrations/teams, session entry if eligible.
- Admin: full CRUD + session control + scoring + result publication + audit.

---

## 8. Database Schema (Finalized)

### 8.1 Identity
- `User` (Better Auth): id, email, passwordHash, emailVerified, createdAt.
- `PlayerProfile`: userId (1:1), fullName, playerName, year, rollNumber (unique), walkIn, createdAt, updatedAt.

### 8.2 Events & content
- `Event`: id, slug, name, category, mode (digital/offline), participationType, durationMinutes, prepDescription, description, rules, instructions, registrationOpen, scheduleStart, scheduleEnd, venue, createdAt, updatedAt.
- `EventRegistration`: id, eventId, playerId, status (active/cancelled), registeredAt, cancelledAt. Unique(eventId, playerId).
- `Team`: id, eventId (Lackathon), name, leaderId, status (open/locked), createdAt.
- `TeamMember`: id, teamId, playerId, joinedAt. Unique(teamId, playerId).
- `TeamInvitation`: id, teamId, inviteeId, status (pending/accepted/rejected/expired), createdAt, respondedAt. Unique(teamId, inviteeId). Expires when registration closes.

### 8.3 Digital sessions
- `Session`: id, eventId, passCode (unique, high-entropy), durationSeconds, status (created/waiting/live/paused/ended), startedAt, pausedAt, endedAt, remainingSeconds, createdBy, createdAt.
- `SessionParticipant`: id, sessionId, playerId, status (joined/waiting/active/finished/terminated/disconnected), joinedAt, leftAt, warningsCount, terminatedReason, finalScore (nullable), rank (nullable), lastSeenAt.
- `SessionAnnouncement`: id, sessionId, message, createdAt.

### 8.4 Challenges & submissions
- `Challenge`: id, eventId, type (code/bug/quiz/typing), title, description, difficulty, points, order, languageConfig (JSON), content (statement, constraints, starterCode), createdAt.
- `TestCase`: id, challengeId, kind (sample/hidden), input, expectedOutput, weight, order. Hidden inputs never sent to client.
- `QuizQuestion`: id, eventId, text, options (JSON), correctOption, points, order.
- `TypingPassage`: id, eventId, text, order.
- `ScoringConfig`: id, eventId, partialCreditMode, penaltyPerFailure, quizNegativeMarking, typingWeights (JSON), timeTieBreak, leaderboardVisible, custom (JSON).

- `Submission`: id, sessionId, participantId, challengeId, languageId, code, kind (run/submit), status (queued/running/completed/failed), passedTests, totalTests, scoreDelta, executionTimeMs, errorMessage, createdAt, completedAt, idempotencyKey (unique).
- `QuizAttempt`: id, sessionId, participantId, answers (JSON: questionId→option), score, submittedAt, finalizedReason (manual/auto-timeout/auto-stop).
- `TypingAttempt`: id, sessionId, participantId, passageId, typedText, errors, wpm, accuracy, timeMs, completedAt, passageCompleted.

### 8.5 Results & ops
- `Result`: id, sessionId, participantId, totalScore, rank, timeTakenMs, status (pending/reviewed/published), remarks, reviewedBy, reviewedAt, publishedAt.
- `Announcement`: id, scope (global/event), eventId (nullable), title, body, publishedAt, authorId.
- `AuditLog`: id, actorId, action, entityType, entityId, payload (JSON), createdAt.

### 8.6 Indexes / constraints
- Unique roll number; unique pass code; unique (eventId, playerId) registration; unique idempotency key; indexes on session status, participant session, submission session/challenge.

---

## 9. API Design

### 9.1 REST (selected endpoints; full OpenAPI generated during implementation)

Auth (Better Auth): `/api/auth/*`.

Public:
- `GET /api/events` — list events.
- `GET /api/events/:slug` — detail.
- `GET /api/schedule` — schedule.
- `GET /api/results` — published results (filtered).
- `GET /api/announcements` — global/event announcements.

Player:
- `GET /api/me`, `PATCH /api/me`.
- `POST /api/events/:id/register`, `DELETE /api/events/:id/register`.
- Teams: `POST /api/teams`, `POST /api/teams/:id/invitations`, `POST /api/invitations/:id/accept|reject`, `DELETE /api/teams/:id/members/:playerId`.
- `POST /api/sessions/enter` (pass code) → join waiting room.
- `GET /api/sessions/:id/state`.
- Arena: `GET /api/arena/:sessionId/challenges`, `POST .../run`, `POST .../submit`, quiz save/submit, typing progress.
- `POST /api/arena/:sessionId/leave` (requires EXIT confirmation token).

Admin (all under `/api/admin/*`, role-gated):
- Players CRUD + search + walk-in create.
- Events CRUD + registration open/close.
- Registrations list/add/cancel.
- Teams list/edit.
- Challenges CRUD + bulk import (CSV/JSON) + test cases.
- Sessions CRUD + pass regen + control (start/pause/resume/extend/stop) + announcements.
- Submissions list/review; scoring config; results review/edit/publish.
- Audit log read.

### 9.2 WebSocket events (Socket.io, same origin/port)

Rooms: `session:{id}`, `admin:session:{id}`.

Client→Server: `session:join`, `arena:heartbeat`, `typing:progress`, `quiz:saveAnswers`.
Server→Client: `session:status`, `timer:sync` (remainingSeconds, serverTime), `participant:joined/left`, `warning:issued`, `auto:submitted`, `submission:result`, `leaderboard:update`, `announcement:new`, `arena:paused`.

Timer sync: server broadcasts remaining seconds every 1s while live; client renders from server value; on reconnect, server sends authoritative remaining.

Team invitations: idempotent create; expire automatically when registration closes; duplicate accept/reject is a no-op returning current state.

---

## 10. Realtime & Session Management

### 10.1 Session state machine (finalized)

States: `CREATED → WAITING → LIVE → PAUSED → LIVE → ENDED`.

Transitions and guards:
- `CREATED → WAITING`: on session creation (participants may join; competition not started).
- `WAITING → LIVE`: admin **Start** (requires at least one eligible participant; only one LIVE session per event).
- `LIVE → PAUSED`: admin **Pause**.
- `PAUSED → LIVE`: admin **Resume**.
- `LIVE|PAUSED → ENDED`: admin **Stop** (requires confirmation payload) or timer expiry (automatic).
- `ENDED` is terminal; no further transitions.

Pause: freezes timer (records pausedAt, stops decrement), suspends submissions, preserves progress.
Stop confirmation displays: active participants, completed participants, pending submissions, consequences.
After stop: new submissions rejected; existing work preserved; finalization jobs enqueued.

### 10.2 Waiting room
Displays event name, session info, participant list, readiness, status, announcements. Entering = check-in. Server tracks presence via heartbeat (every 10s; stale after 30s).

### 10.3 Controls
Start sets `startedAt`, `remainingSeconds=duration`, status LIVE, broadcasts. Pause freezes. Resume recomputes `lastTickAt=now`. Extend adds seconds (admin-only, any positive amount). Stop requires confirmation.

### 10.4 Multiple sessions
Event can have multiple sessions, each own pass/participants/timing/results. Only one LIVE session per event (enforced by DB partial unique index + server check).

### 10.5 On-the-spot registration
Admin finds/creates player (roll-number uniqueness check), adds to event and/or session. Walk-in accounts email-unverified but session-eligible.

### 10.6 Timer authority
Single Node process: in-process 1s interval while LIVE. `remainingSeconds`, `lastTickAt`, `status` persisted to PostgreSQL on state changes and every 10s. On process restart, timers reconstruct from persisted state. Broadcast every 1s. Client never computes authoritative time; renders server value. On reconnect, server pushes authoritative remaining. No Redis or external scheduler.

---

## 11. Competition Engines & Event Rules (Finalized)

### 11.1 Shared arena shell
Common: session timer, status banner, warnings, leave flow, autosave, reconnection, submission history, progress. Event-specific UI plugged in.

### 11.2 Code Rush
Rules:
- Individual, 30 minutes, Digital Arena.
- All configured problems available after start; any order.
- Each problem: statement, constraints, visible sample I/O.
- Select language (admin-configured), write solution in Monaco.
- Run: executes against visible samples; repeatable; no score effect; not a submission.
- Submit: executes against hidden tests; scores; records timestamp + elapsed.
- Unlimited attempts; each failed submit incurs penalty.
- Session end finalizes submissions.

Scoring: Section 13.1.

### 11.3 Bug Hunt
Rules:
- Individual, 30 minutes, Digital Arena.
- Each challenge is an independent buggy program (syntax/logic/runtime/conditional/loop/calculation/edge-case errors).
- Expected behavior + visible sample I/O provided.
- Languages configurable separately from Code Rush.
- Run/Submit semantics same as Code Rush.
- Feedback: compile status + passed/failed counts; hidden inputs concealed.
- Unlimited attempts; penalties apply.

Scoring: Section 13.1.

### 11.4 Tech Quiz Arena
Rules:
- Individual, 30 minutes, Digital Arena.
- MCQ only; all questions displayed together; one overall timer.
- Navigate and change answers before final submission.
- Single final submission of complete answer sheet.
- Auto-evaluate on submit.
- On session end: auto-finalize saved answers; unanswered = 0.

Scoring: Section 13.2.

### 11.5 Keyboard Ninjas
Rules:
- Individual, 30 minutes, Digital Arena.
- Same passages in same order for all participants.
- Multiple shorter passages.
- Can continue typing without correcting every mistake; mistakes recorded.
- System tracks typed chars, errors, speed, accuracy until session ends.

Scoring: Section 13.3.

### 11.6 UI Battle (offline)
Rules:
- Individual, 30 minutes, offline competition and judging.
- Students register via website; brief revealed at start by organizers.
- Participants use preferred design tools; no pre-made design for the announced challenge.
- Work presented/handed in by deadline; manual evaluation outside platform.
- Platform involvement: event info, registration, announcements only. No online workspace or in-arena judging.

### 11.7 Lackathon (offline)
Rules:
- Individual or team of 2–4; 1 day prep + 30-minute presentation.
- Problem statement released one day before.
- Participants use own dev environment and permitted tools; AI tools allowed if explainable.
- Presentation + demo + Q&A; manual evaluation outside platform.
- Team rules: leader creates team, invites registered players, accept/reject, size 2–4, registration can happen before all members join, membership locked when registration closes, final team must satisfy size before competition, player may join different teams for different events.
- Platform involvement: info, registration, team management, invitations, announcements, schedule. No online workspace.

---

## 12. Monaco Editor & Judge0 CE Integration

### 12.1 Monaco
- `@monaco-editor/react`; lazy-loaded per arena route.
- Language modes mapped to admin-configured languages.
- Autosave code to server (debounced 1s) + localStorage fallback.
- Theme: dark (violet-tinted).
- Copy/paste: not restricted (recommended; approval if organizers want restriction).

### 12.2 Judge0 CE (self-hosted, isolated Docker) — security & concurrency policy

Deployment: isolated Docker container(s) on the same host; internal network only; no host port exposure except via app if needed (prefer internal).

Security:
- `ENABLE_NETWORK=false` (no internet egress from submissions).
- Resource limits: `CPU_TIME_LIMIT=5`, `MAX_CPU_TIME_LIMIT=10`, `WALL_TIME_LIMIT=10`, `MEMORY_LIMIT=256000` KB, `MAX_MEMORY_LIMIT=512000` KB, `STACK_LIMIT=64000` KB, `MAX_PROCESSES_AND_OR_THREADS=64`, `MAX_FILE_SIZE=1024` KB.
- App-enforced: max source code 64 KB; max 50 test cases per challenge; max 10 Run/min and 5 Submit/min per user; request timeout 30s with 3 retries/backoff.
- Output sanitization: truncate stdout/stderr to 4 KB; HTML-escape before render; never return hidden test inputs/expected.
- Pin Judge0 version; upgrade only via staging test.

Concurrency:
- Judge0 worker concurrency: configurable, default 2–4 (adjust to host CPU).
- App-side: direct REST submission with a simple in-process semaphore (max 4 concurrent executions); excess requests wait up to 30s then return "busy, retry shortly".
- Timeouts enforced by Judge0; app cancels polling after 30s. No separate queue service.

Supported language initial list (approval required): C, C++, Java, Python 3, JavaScript (Node), Go, Rust. Admin may enable/disable per event type.

### 12.3 Execution workflow
Player editor → App server (auth + eligibility + idempotency + rate limit) → Judge0 → App server (score calc) → Player result + DB persistence.

---

## 13. Scoring & Results (Finalized)

### 13.1 Code Rush / Bug Hunt
- Each challenge has admin-set point value (default 100).
- Run never affects score.
- Submit scoring:
  - `passedHidden`, `totalHidden` from Judge0.
  - Partial credit (best attempt): `round(points * passedHidden / totalHidden)`.
  - Penalty: `penaltyPerFailure` (default 2, range 0–20) per failed submission (compile/runtime/wrong answer).
  - Challenge score = `max(0, bestPartialCredit - penaltyPerFailure * failedAttempts)`.
  - Total = sum of challenge scores, floor 0.
- Time recorded: submission timestamp, elapsed per challenge, total participation time, completion time.
- Rank tie-break: totalScore desc → timeTakenMs asc → failedAttempts asc.

### 13.2 Tech Quiz
- Per-question points (default 1, admin-set).
- No negative marking by default (configurable 0 or -1 per wrong answer; default off).
- Unanswered = 0.
- Total = sum correct (minus negatives if enabled).
- Rank tie-break: score desc → submissionTime asc.

### 13.3 Keyboard Ninjas
- `WPM = (correctChars / 5) / minutes` (minimum 1 minute; use actual elapsed if >= 1 min).
- `accuracy = (correctChars / totalTyped) * 100` (0 if totalTyped = 0).
- `score = round(WPM * (accuracy / 100))` (effective WPM, integer).
- Rank tie-break: score desc → timeTakenMs asc → errors asc.

### 13.4 Result processing
- On session end: finalize (auto-submit unsaved quiz answers), compute totals and ranks, store `Result` rows status `pending`.
- Admin review: view submissions, adjust scores, add remarks.
- Publish: explicit action sets status `published`, exposes to player/public per visibility.
- Manual scores for offline events (UI Battle/Lackathon) can be entered by admin if organizers want platform-recorded results (default: platform hosts registration/info only; **approval: Yes**).

### 13.5 Leaderboards
- Live visibility configurable per event (`ScoringConfig.leaderboardVisible`, default false during event, publish after).
- Public identity = playerName.
- Show score, rank, time taken, submission status, remarks.

---

## 14. Anti-Cheating, Autosave & Reconnection (Finalized)

### 14.1 Anti-cheat policy
- Monitor `visibilitychange`, window blur/focus, fullscreen exit.
- Incident escalation: 1st = warning (modal, acknowledge to resume); 2nd = final warning; 3rd = auto-submit current work + terminate participation.
- 15s grace period when away from active arena view: timer continues; interaction suspended; return within 15s → record incident + warning; beyond 15s → auto-submit + terminate.
- Voluntary exit: Leave Arena → warning → type `EXIT` (exact, case-sensitive) → autosave + submit in-progress work → terminate.
- Tab switch alone does not immediately terminate.
- Network drop is **not** an incident.
- Fullscreen: request on arena entry via user gesture; if browser blocks, continue without fullscreen and log (no hard block). **Approval: Yes** if organizers want hard block (not recommended).
- Browser-based monitoring cannot fully prevent cheating; document optional managed lab/kiosk mode for stronger lockdown (out of scope).

### 14.2 Autosave & reconnection
- Code/quiz answers/typing progress autosaved (debounced) to server + localStorage fallback.
- Reconnect window: 5 minutes after disconnect before participation marked `disconnected` and saved work auto-submitted.
- Reconnection within window restores session + saved work; timer unaffected (server authoritative).
- After window: auto-submit saved work; participant may reconnect read-only to view final state.
- Browser refresh must not reset timer.

### 14.3 Concurrent submissions & duplicate handling
- Client sends idempotency key per action; server deduplicates.
- Concurrent submissions for same challenge: serialized per (session, participant, challenge) via DB transaction/lock; later request returns existing result.
- Run requests are not scored and may execute concurrently (queued).

---

## 15. Public Website (GSAP) & Dashboard

### 15.1 Public site (per DESIGN.md)
- Routes: `/`, `/events`, `/events/:slug`, `/schedule`, `/about`, `/results`, `/contact`, `/login`, `/register`, `/verify-email`.
- Hero: full-screen, staggered typography + central 3D object, CTAs Register Now / Explore Events, scroll indicator.
- Festival intro, featured showcases (pinned scroll on desktop), complete event grid, animated vertical timeline schedule, final CTA, footer.
- Minimal navbar + full-screen animated menu.
- Split-screen auth pages.
- Mobile: responsive cinematic, simplify pinned sections, respect reduced-motion.
- All motion purposeful; content understandable without animation.

### 15.2 Player dashboard
- Routes: `/dashboard`, `/dashboard/events`, `/dashboard/teams`, `/dashboard/announcements`, `/dashboard/results`, `/dashboard/profile`.
- Collapsible sidebar (desktop), bottom nav (mobile). Overview-first: welcome, profile summary, upcoming/registered events, active session access, discover events, team invitations, announcements, recent results.
- Promote active session/waiting-room/arena access near top.
- Calmer motion; no cinematic scroll effects in task flows.

### 15.3 Admin panel
- `/admin` + management routes. Persistent sidebar, tables, search/filter, status indicators, confirmation dialogs, restrained transitions.
- Sections: overview, players, events, registrations, teams, challenges, sessions, submissions, scoring/results, announcements, audit log.

### 15.4 Design tokens
- Colors: `#0D0B12`, `#17131F`, `#7357FF`, `#A78BFA`, `#FFFFFF`, `#A9A2B8`.
- TLD wordmark, independent identity; suggested mark `TLD.`.
- Typography: oversized bold geometric display + clean sans body.
- Event-specific artwork with violet anchor.

---

## 16. Security

- HTTPS only if TLS is configured; otherwise LAN/VPN access. No mandatory reverse proxy; app listens on its configured port.
- Better Auth secure cookies; CSRF; rate limiting (auth, execution endpoints).
- Input validation with Zod on all endpoints; Prisma parameterized queries.
- RBAC middleware on admin routes.
- Judge0 isolated (Section 12.2).
- Hidden tests never serialized to client; server-only.
- Secrets in env; never committed; `.env.example` only; env file permissions 600.
- Admin actions audit-logged.
- Data minimization on public leaderboards (playerName only).
- Dependency scanning (npm audit / SCA) in CI.
- Backups for Postgres; restore tested.
- Session pass codes: high entropy (16+ chars); rate-limited entry attempts (10/min/IP); optional expiry after session end.
- Idempotency keys to prevent duplicate submissions.
- XSS: sanitize rendered content; CSP headers.
- File upload (bulk import): size limits (5 MB), content-type validation, safe parsing.

---

## 17. Testing Strategy

- Unit: scoring functions, validation schemas, timer logic, rank calculation.
- Integration: auth flows, registration/team flows, session lifecycle, run/submit execution (Judge0 in test env), autosave/reconnect.
- E2E (Playwright): registration → event register → session enter → wait → compete (code/quiz/typing) → results; admin flows; anti-cheat warning flow.
- Contract: API request/response schemas.
- Operational check (no formal load testing): verify app startup and service communication on the actual host; verify Judge0 execution, queue handling, timeouts, resource limits and failure recovery using ordinary test submissions; perform a small real-world operational check before the event; monitor actual resource usage during normal operation and document limitations.
- Security: authz tests (player cannot access admin), hidden test non-exposure, rate limits.
- Accessibility: keyboard nav, focus, reduced motion, screen reader basics.
- Every new non-trivial logic leaves a small test or assert-based self-check.

---

## 18. Deployment & Production Readiness (Self-Hosted)

### 18.1 Hosting decision (confirmed)
- **Confirmed:** self-hosted on a home server or college PC running Linux. No VPS, cloud hosting or paid infrastructure is mandatory.
- Same application architecture on either machine; no host-specific code paths.
- Do not assume CPU/RAM/storage/network specs. Requirements in Section 18.4 are targets to validate.
- Domain/TLS optional: if no public domain, use LAN/VPN access with a self-signed certificate or direct HTTP on the local port. Public internet exposure is optional and must be explicitly configured.

### 18.2 Application runtime
- Application: Next.js + Socket.io through the same Node.js application server and local port.
- Process management: systemd manages and restarts the application (`Restart=always`, `RestartSec=5`, start on boot).
- No reverse proxy (no Caddy/Nginx): app runs directly on its configured port.
- External access configuration: none required beyond firewall/port allowance; no additional infrastructure.

### 18.3 Data services
- PostgreSQL: native Linux installation managed by systemd.
- Judge0 CE: isolated Docker deployment (Docker required for Judge0 execution isolation only).
- No Redis or other data service.
- Both remain internal/private; never directly exposed to application users.

### 18.4 Hardware requirements (targets to validate, not guarantees)
- **Development / very-low-load (not production-validated):** 2 CPU cores, 4 GB RAM.
- **Minimum production (expected ~75 participants):** 4 CPU cores, 8 GB RAM, 40 GB SSD, stable LAN.
- **Recommended (Judge0 on same host):** 4–8 CPU cores, 8–16 GB RAM, 100 GB SSD, stable LAN.
- Distinguish connected participants (WebSocket sessions) from simultaneous code executions (Judge0 workers). Not all participants execute code at the same time; Judge0 dominates CPU/RAM; size accordingly and keep worker concurrency conservative and configurable.
- Expected participation is approximately 75 (≈50% of ~150 students). No large-scale load testing; verify startup, service communication and ordinary submissions on the actual host and monitor resource usage.

### 18.5 Environment configuration
- `.env.development` and `.env.production`; secrets in `.env` (mode 600), never committed; `.env.example` documents keys.
- Dev: hot-reload, verbose logging, optional seeded data.
- Prod: optimized build, minimal logging, backups enabled, health checks active.

### 18.6 Health checks, logging & migrations
- Health endpoints: `/health`, `/health/db`, `/health/redis`, `/health/judge0`; systemd restarts on failure.
- Structured JSON logs (pino) to journald; log rotation; no secrets in logs.
- DB migrations via Prisma migrate on deploy; seed script for 6 events + admin account + scoring defaults.

### 18.7 Backups & disaster recovery
- Back up the database before the event and after final results are recorded.
- Simple scheduled PostgreSQL backups (`pg_dump` via cron/systemd timer) to a local directory; separate physical backup destination where available (NAS/USB) via rsync.
- Retain a small number of copies; test restore before the event.
- Restore procedure documented; restore into a fresh database, verify, then point the app at it.
- Export participant registrations and final results (CSV) for archival.
- App env files backed up with DB dumps.
- Disaster recovery: rebuild on a fresh machine from backups + repo; RTO 4 hours and RPO 24 hours are objectives, not guarantees.
- No mandatory paid services. No elaborate monitoring stack; basic logs, health checks and restart policies.

### 18.8 Update procedure
- Pull latest release tag/artifact on the host → install deps → run migrations → restart systemd services → smoke test.
- No direct CI/CD access to the host; updates are manual or cron-driven.

### 18.9 Pre-deployment checklist
- [ ] OS updated; firewall enabled; only required port(s) open.
- [ ] Node.js, PostgreSQL (and Docker for Judge0) installed at pinned versions.
- [ ] Judge0 CE deployed internally; sandbox verified (no network egress).
- [ ] `.env.production` created (mode 600); secrets set.
- [ ] DB migrated and seeded; admin account created.
- [ ] Backups scheduled; test restore completed.
- [ ] Health checks and systemd restarts verified.
- [ ] Operational check completed on actual hardware; resource usage and limitations documented.
- [ ] TLS configured if publicly exposed; otherwise LAN/VPN access confirmed.
- [ ] Pre-event content loaded; passes generated; admin accounts ready.

### 18.10 Operational
- Runbooks: start/stop session, Judge0 outage, DB restore, result reprocessing, host rebuild.
- Pre-event checklist: content loaded, passes generated, operational check passed, backup verified, admin accounts ready.
- Data retention: retain all event data 12 months; admin may hard-delete test data only before event.

---

## 19. Milestones

Each milestone: deliverable, dependencies, acceptance. Owners assigned by name/agent id before apply phase (CONTRIBUTING §1). Validation must pass before merge to `dev`.

### M0 — Project bootstrap & environment readiness
- **Deliverable:** Approved stack, repo scaffolding, lint/format, TS config, CI skeleton, env template, design tokens.
- **Dependencies:** Stack approval.
- **Acceptance:** `npm run build`/lint/test pass; doctor READY; no app logic yet.

### M1 — Foundation: DB, auth, design system
- **Deliverable:** Prisma schema + migrations, Better Auth integration, base UI components/tokens, layout shells.
- **Dependencies:** M0.
- **Acceptance:** Auth signup/login/verify works; DB migrate; component library renders.

### M2 — Public website (GSAP)
- **Deliverable:** Homepage (hero, intro, showcases, grid, timeline, CTA, footer), event detail pages, schedule, about, contact, results (published), full-screen menu.
- **Dependencies:** M1 (events data).
- **Acceptance:** Responsive; Lighthouse perf/a11y targets; reduced-motion respected; content from DB.

### M3 — Player platform
- **Deliverable:** Dashboard (overview, events, teams, announcements, results, profile), registration/cancellation, team create/invite/accept/reject, profile edit.
- **Dependencies:** M1, M2.
- **Acceptance:** E2E registration→dashboard; duplicate prevention; team lock rules.

### M4 — Admin panel core
- **Deliverable:** Admin auth gate, dashboard metrics, player/event/registration/team CRUD, search, walk-in registration, announcements.
- **Dependencies:** M1, M3.
- **Acceptance:** Admin can manage players/events/registrations; audit log entries.

### M5 — Challenge & content management
- **Deliverable:** Challenge CRUD + bulk import (code/bug/quiz/typing), test cases, language config, scoring config.
- **Dependencies:** M4.
- **Acceptance:** Admin can create a full Code Rush problem set with hidden tests; import works.

### M6 — Digital session management & realtime core
- **Deliverable:** Session CRUD, pass generation, waiting room, lifecycle controls (start/pause/resume/extend/stop), announcements, presence, timer sync, multiple sessions, one-live-per-event enforcement.
- **Dependencies:** M4.
- **Acceptance:** E2E create session → players enter → start → pause → resume → stop; timer authoritative.

### M7 — Code Rush engine
- **Deliverable:** Arena UI, Monaco, Run/Submit, Judge0 integration, scoring, submission history, progress.
- **Dependencies:** M5, M6, Judge0 deployed.
- **Acceptance:** Player solves sample problem; hidden tests score; penalties apply; time recorded.

### M8 — Bug Hunt engine
- **Deliverable:** Reuse M7 with buggy programs; separate language config; feedback counts.
- **Dependencies:** M7.
- **Acceptance:** Debug challenge flow works end-to-end.

### M9 — Tech Quiz engine
- **Deliverable:** Quiz UI, autosave answers, final submit, auto-evaluate, session-end finalization.
- **Dependencies:** M6.
- **Acceptance:** Full quiz flow; auto-finalize on timeout.

### M10 — Keyboard Ninjas engine
- **Deliverable:** Typing UI, metrics, passage progression, scoring.
- **Dependencies:** M6.
- **Acceptance:** Typing flow; WPM/accuracy computed.

### M11 — Scoring, results & leaderboards
- **Deliverable:** Result computation on session end, admin review/edit/publish, leaderboards (live configurable), published results pages.
- **Dependencies:** M7–M10.
- **Acceptance:** Results published only after admin approval; public leaderboard uses playerName.

### M12 — Anti-cheat, autosave & reconnection
- **Deliverable:** Visibility/focus monitoring, escalation, grace period, voluntary exit, autosave, reconnect restore, concurrent submission handling.
- **Dependencies:** M6, M7–M10.
- **Acceptance:** E2E warning escalation; refresh restores; network drop reconnect works.

### M13 — Offline events support (UI Battle, Lackathon)
- **Deliverable:** Event pages (M2); registration/teams/announcements/schedule cover Lackathon; optional manual result entry.
- **Dependencies:** M3, M4.
- **Acceptance:** Lackathon team flow complete; UI Battle info visible.

### M14 — Security hardening & performance
- **Deliverable:** Rate limits, CSP, headers, Judge0 limits, operational check on actual host, backup/restore.
- **Dependencies:** M7–M12.
- **Acceptance:** Operational check documented; security checklist passed.

### M15 — Testing & QA
- **Deliverable:** Full test suite, E2E, a11y, bug fixes.
- **Dependencies:** All.
- **Acceptance:** CI green; no critical bugs.

### M16 — Deployment & production readiness
- **Deliverable:** Self-hosted deployment (systemd), env config, backups, runbooks, pre-event checklist, seed content.
- **Dependencies:** M15.
- **Acceptance:** Staging deploy on target host; production checklist signed off.

---

## 20. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Judge0 burst load on submit | Medium | Conservative worker concurrency, timeouts/resource limits, ordinary test submissions |
| Self-hosted hardware capacity below expected ~75-participant load | Medium | Verify startup and ordinary submissions on actual host; monitor resource usage; reduce Judge0 concurrency or session size if needed |
| Host downtime / single machine (no HA) | High | Documented restore runbook; backups; optional standby machine |
| Hidden test leakage | Critical | Server-only test cases; sanitize outputs |
| Time drift / client clock trust | High | Server-authoritative timer; sync every 1s |
| Scoring formula ambiguity | Medium | Defaults frozen here; admin review before publish |
| Browser anti-cheat bypass | Medium | Document kiosk option; warn organizers |
| Email deliverability | Medium | Test provider early; walk-in bypass |
| Data loss on refresh/disconnect | High | Autosave + idempotency + reconnect |
| Scope creep into offline workspaces | Medium | Enforce non-goals |
| Concurrency bugs in scoring | High | Transactions + idempotency keys |
| Judge0 version drift | Low | Pin version in compose |

---

## 21. OpenSpec Workflow

Per `AGENTS.md` §3, each non-trivial milestone/change MUST be proposed via OpenSpec (`spec-driven`) before implementation: propose → apply → archive. This plan is the planning artifact; implementation should create one OpenSpec change per milestone (or logical slice) with proposal, delta specs, design and tasks, including named owners, dependencies, affected files and verification criteria. Trivial edits may skip OpenSpec with reason recorded.

---

## 22. Confirmed Decisions and Remaining Approvals

### 22.1 Confirmed (not pending)
The following are already confirmed and must not be treated as open decisions:
- Self-hosting on a Linux home server or college PC.
- Native Node.js application managed by systemd.
- Native PostgreSQL service managed by systemd (no Redis).
- Judge0 CE in an isolated Docker deployment.
- No mandatory Docker deployment for the overall application.
- No reverse proxy requirement.
- Application and Socket.io running through the same Node.js server and port.
- PostgreSQL and Judge0 remaining private/internal.
- Expected participation ~75 (no large-scale load testing).
- Scoring defaults, anti-cheat escalation, reconnection window, Judge0 limits, accessibility target (WCAG 2.2 AA), and timer authority.

### 22.2 Decisions needed before development
These affect architecture, infrastructure or core behavior and should be approved before M0/M1.

1. **Technology stack as a unit** (Section 5). Recommendation: approve as proposed (Next.js + Socket.io + Prisma/PostgreSQL + Better Auth). Trade-off: established ecosystem vs. complexity.
2. **Email provider**: Resend (recommended) vs SMTP-only. Recommendation: Resend primary with SMTP fallback. Trade-off: Resend improves deliverability; SMTP-only avoids a third party.
3. **Initial programming language support**: Python 3, C, C++, Java (recommended core set) vs larger set. Recommendation: core set first. Trade-off: fewer Judge0 images and lower resource use vs. broader participant choice.
4. **3D hero in v1**: defer (recommended) vs include. Recommendation: defer to v2 to reduce bundle size and complexity.
5. **Data retention**: 12 months (recommended) vs shorter. Recommendation: 12 months.
6. **Fullscreen enforcement**: soft request (recommended) vs hard block. Recommendation: soft request.
7. **Monaco copy/paste restriction**: not enforced (recommended) vs enforce. Recommendation: not enforced.
8. **Offline event result management**: platform hosts registration/info only (recommended) vs allow admin to record manual results. Recommendation: info-only.

Confirmed (not pending): self-hosted Linux; native Node app via systemd; native PostgreSQL (no Redis); Judge0 in Docker; no reverse proxy; app + Socket.io same process/port; services private; no large-scale load testing.

### 22.3 Decisions that can be finalized during the relevant milestone
These are content/operational and do not block development.

- Event schedule times, durations and venue details (M2/M6).
- Question bank, quiz questions and coding challenges (M5/M9/M7/M8).
- Supported language enable/disable per event (M5/M7) — admin config.
- Scoring defaults per event (M11) — admin config; defaults already set.
- Fullscreen/anti-cheat policy already decided (soft request).

Minor technical defaults already selected (no approval required): scoring formulas, anti-cheat escalation, reconnection window, Judge0 limits, accessibility target (WCAG 2.2 AA), and timer authority.

---

## 23. Implementation Readiness

- Requirements preserved from `EVENTS_DETAILS.md`, `ARENA.md`, `DESIGN.md` (not modified).
- All previously open event rules, scoring formulas, session behavior, anti-cheat, reconnection, Judge0 security, architecture, infrastructure, deployment, testing and operational risks are now resolved with concrete defaults.
- Hosting approach confirmed as self-hosted Linux with no reverse proxy; Docker only for Judge0.
- Milestones, dependencies, deliverables and acceptance criteria are defined.
- Decisions requiring approval are listed in Section 22.

**This is a planning-only deliverable. No code, dependencies or services have been initialized. Implementation will not begin until you explicitly approve.**
