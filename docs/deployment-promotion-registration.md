# Deployment: Promotion + Player Registration Only

This deployment profile is for using TECH LITERACY DAY as a **public landing/details site and player registration flow**. It is **not** approved for live digital arena/session operations.

## Scope

**Safe for this deployment:**
- Public landing page, event index, event detail pages.
- Published canonical event content and public player-name roster.
- Player signup, login, sign out.
- Player event registration/cancel and dashboard registration/team views.
- Admin bootstrap and basic admin data checks only as needed for setup.

**Do NOT use for live ops yet:**
- Admin arena session control room / live monitor.
- Starting, pausing, extending, stopping, or operating live digital sessions.
- Player waiting room / arena participation as a live event operation.
- Treating admin event create/delete as normal ops; canonical events come from seed.

Reason: arena ops revision is planned but not implemented (`docs/superpowers/plans/2026-11-30-full-arena-ops-revision.md` in dev workspace context; arena flow has known gaps).

## Required Environment

Create `.env` from `.env.example` (`chmod 600 .env`) and set:

| Variable | Required | Production value guidance |
|---|---|---|
| `NODE_ENV` | yes | `production` |
| `PORT` | yes | App listen port, default `3000` |
| `NEXT_PUBLIC_APP_URL` | yes | Public HTTPS URL, e.g. `https://techliteracy.example.edu` |
| `BETTER_AUTH_URL` | yes | Same public base URL as auth expects |
| `BETTER_AUTH_SECRET` | yes | Long random secret: `openssl rand -base64 32` |
| `DATABASE_URL` | yes | PostgreSQL connection string for production DB |
| `JUDGE0_URL` | optional | Only needed for code arena features; keep `http://127.0.0.1:2358` if used. Not required for promotion+registration-only. |
| SMTP vars | optional | Not required. Email verification/sending is disabled. |

## Deployment Config

- **Docker (recommended for multi-service):** root `Dockerfile`, `docker-compose.yml`, `.env.docker.example`, `docs/deployment-docker.md`. Use `docker compose up -d --build db app` for promotion+registration-only.
- **Systemd (alternative):** `deploy/tech-literacy-day.service` (copy to `/etc/systemd/system/tech-literacy-day.service`, adjust `User/Group/WorkingDirectory/EnvironmentFile`).
- **Nginx reverse proxy example:** `deploy/nginx.conf.example`. Keep app on localhost/private interface; expose only 80/443 publicly.
- **Judge0:** keep disabled/unexposed for this profile unless you explicitly need it later. Never expose port 2358 publicly.

## Pre-Deployment Checklist

### Host and secrets
- [ ] Target Linux host patched; firewall allows only required ports (80/443, SSH admin as policy).
- [ ] Pinned Node.js and PostgreSQL 16 installed.
- [ ] Repo deployed to target path (e.g. `/opt/tech-literacy`) with correct ownership.
- [ ] `.env` created from `.env.example`, `chmod 600 .env`.
- [ ] `BETTER_AUTH_SECRET` is long/random; no dev secret in production.
- [ ] `NEXT_PUBLIC_APP_URL` and `BETTER_AUTH_URL` are correct public HTTPS URLs.
- [ ] `DATABASE_URL` points to production PostgreSQL and credentials are valid.

### Build and data
- [ ] `npm ci` completed successfully.
- [ ] `npx prisma migrate deploy` completed successfully.
- [ ] `npm run build` completed successfully.
- [ ] `npm run db:seed` completed; 6 canonical events are published.
- [ ] First admin configured via `ADMIN_EMAILS` env (or role set to `admin` in DB fallback); no email verification required.
- [ ] Known test/seed arena users are **not** created in production (`npm run db:seed:arena` is dev/testing only).

### Service and network
- [ ] Systemd unit installed: `systemctl daemon-reload && systemctl enable --now tech-literacy-day`.
- [ ] Reverse proxy configured with HTTPS and forwarded headers.
- [ ] App is reachable only through intended proxy/path; internal port not publicly exposed unless intended.
- [ ] `GET /api/health` returns `db: up` (503 only on DB down).

### Smoke Test (must pass before announcement)
- [ ] Home page loads and shows published events.
- [ ] `/events` and all six `/events/<slug>` pages load on desktop and 390px mobile width; no horizontal overflow.
- [ ] Event detail shows readable sections and public registered player names only (no email/real identity leakage).
- [ ] Player can sign up and log in with valid credentials (no email verification step).
- [ ] Authenticated user sees `SIGN OUT`; sign out works.
- [ ] Player can register for a published event; registration appears on dashboard.
- [ ] Player can cancel registration (if enabled by product flow) and state updates correctly.
- [ ] Admin can log in and confirm events/registrations are visible.
- [ ] No live arena/session operation is performed or announced.

## Rollback / Safety

- Before deploy, take DB backup and verify restore path per `docs/runbook.md`.
- If smoke test fails, stop announcement, fix forward or roll back app release; keep DB backup available.
- Do not run `db:seed:arena` on production.
- Do not open live arena sessions until Arena Ops revision is implemented and validated.

## Post-Deploy Record

Record date, host, commit SHA, env URL, migration/seed status, health output, and smoke-test result before public announcement.
