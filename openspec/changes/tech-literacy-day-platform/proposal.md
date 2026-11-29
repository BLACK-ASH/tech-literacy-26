# Proposal

## Why

TECH LITERACY DAY (2 December 2026) needs a single web platform to manage event discovery, registration, teams, four live digital competitions and two offline competitions, plus admin control, scoring and results. Currently there is no implementation. This change establishes the full platform as a self-hosted, simplified, single-event-day system.

## What Changes

- Create the public event website (GSAP/CSS animated, dark-violet identity) with event details, schedule, registration entry points and published results.
- Create Better Auth-based player accounts with mandatory email verification, profiles, event registration and cancellation.
- Create team management for Lackathon (create, invite, accept/reject, lock on close).
- Create admin control panel for players, events, registrations, teams, challenges, sessions, scoring and results.
- Create shared Digital Session system (pass, waiting room, lifecycle, server-authoritative timer, admin controls).
- Create Code Rush and Bug Hunt engines using Monaco Editor and self-hosted Judge0 CE.
- Create Tech Quiz Arena and Keyboard Ninjas engines.
- Create common scoring, result review/approval/publication and leaderboards.
- Create anti-cheating monitoring, autosave, reconnection and voluntary exit flow.
- Create self-hosted Linux deployment documentation and runtime (systemd, PostgreSQL, Judge0 Docker).

## Capabilities

### New Capabilities
- `public-website`: public event pages, schedule, results, navigation and animated hero.
- `authentication-accounts`: player registration, login, verification, profile, roles.
- `event-registration-teams`: event registration/cancellation and Lackathon team management.
- `admin-management`: admin CRUD for players, events, registrations, teams, challenges, sessions, announcements.
- `digital-sessions`: session creation, pass, waiting room, lifecycle, timer, controls, announcements.
- `code-competitions`: Code Rush and Bug Hunt arenas, Monaco editor, Run/Submit, scoring.
- `quiz-typing`: Tech Quiz Arena and Keyboard Ninjas arenas and evaluation.
- `scoring-results`: automatic scoring, result processing, review, publication, leaderboards.
- `anti-cheat-recovery`: monitoring, escalation, autosave, reconnection, voluntary exit.
- `judge0-execution`: self-hosted Judge0 integration, sandbox limits, concurrency.

### Modified Capabilities
- (none)

## Impact

- Affected code: new Next.js application under `app/`, `components/`, `lib/`, `prisma/`, `tests/`.
- APIs: REST endpoints under `/api/*` and Socket.io events on the same server/port.
- Dependencies: Next.js, React, TypeScript, Prisma, PostgreSQL, Better Auth, Socket.io, Monaco, Zod, Tailwind, GSAP.
- Systems: self-hosted Linux host with PostgreSQL and Judge0 Docker container.