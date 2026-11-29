# Design

## Context
Stack-agnostic starter; implementation establishes Next.js + TypeScript + Socket.io (single process), Prisma/PostgreSQL, Better Auth, Monaco, Judge0 Docker. Self-hosted Linux, no Redis/reverse proxy. Plan in `docs/implementation-plan.md`.

## Goals / Non-Goals

**Goals:**
- Functional event-day platform for ~75 participants.
- Server-authoritative timers and scoring.
- Hidden test protection and Judge0 isolation.

**Non-Goals:**
- SaaS/multi-tenant, HA, cloud infra, stress testing.

## Decisions

- Single Node process hosts Next.js and Socket.io (same port).
- PostgreSQL only; in-memory session timer persisted periodically.
- Direct Judge0 REST integration with in-process concurrency limit.
- Better Auth for auth; Prisma for data.
- GSAP/CSS animated hero instead of 3D.

## Risks / Trade-offs

- Single machine failure mitigated by backups/runbook.
- In-memory timer lost on crash mitigated by periodic persistence.