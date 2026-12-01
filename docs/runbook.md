# Operations runbook

Self-hosted Linux host, no reverse proxy. App listens on `PORT` (default 3000) and is managed by systemd; PostgreSQL is native; Judge0 CE runs in Docker and is only reachable on `127.0.0.1:2358`.

## First install

1. Install pinned Node.js, PostgreSQL 16 and Docker.
2. Clone the repo to `/opt/tech-literacy`; `npm ci`.
3. Create `.env` from `.env.example` (`chmod 600 .env`), set a long `BETTER_AUTH_SECRET`, production URLs, `DATABASE_URL` and `JUDGE0_URL`.
4. `npx prisma migrate deploy`, `npm run db:seed` to publish the six confirmed events on the public homepage, and create the first admin by setting `ADMIN_EMAILS` in `.env` to that account's email (comma/space-separated), then signing up/logging in. As a fallback, set `role="admin"` in the database. Email verification is not required for login.

Public visual prerequisites: the six seeded events are required for the homepage event worlds and `/events/<slug>` detail designs; the visual system uses only custom CSS/SVG artwork and has no external image assets to deploy or cache.

For local arena testing only, run `npm run db:seed:arena`. This is opt-in so production `npm run db:seed` never creates known test credentials. It creates two verified players and one verified admin with password `ArenaTest123!`, registers them for the four digital arena events, and creates a startable Tech Quiz Arena session with pass code `ABC12345`. Reseeding does not replace an existing account password or session; delete the seeded session in the admin UI if a fresh one is needed.
5. Copy `deploy/tech-literacy-day.service` to `/etc/systemd/system/`, adjust user/path, then:
   `systemctl daemon-reload && systemctl enable --now tech-literacy-day`
6. Judge0: copy `deploy/judge0/.env.example` to `deploy/judge0/.env`, set passwords/token, then `cd deploy/judge0 && docker compose up -d`. Workers require `privileged: true` in Judge0 CE to sandbox untrusted code; treat the host as a trusted execution boundary and keep port 2358 bound to localhost. Resource limits are declared in `.env.example`.
7. Smoke test: `curl -s http://localhost:3000/api/health` — `db` must be `up`; `judge0` should be `up` when code arenas are used.

## Health and logs

- Health: `GET /api/health` returns `{status, db, judge0, time}`; 503 only when the database is down.
- Logs: `journalctl -u tech-literacy-day -f`. No secrets in logs.
- App restart: `systemctl restart tech-literacy-day`.

## Backups and restore

- Schedule `scripts/backup.sh` via cron or a systemd timer, e.g. daily at 02:00. It writes custom-format pg_dump files to `BACKUP_DIR`, keeps 14 days, and optionally rsyncs to `BACKUP_REMOTE_DIR` (NAS/USB).
- Before the event: run a backup and one test restore into a scratch database:
  `createdb restore_test && pg_restore --clean --if-exists --dbname=restore_test <latest.dump>`
- Restore into production: stop the app, `pg_restore --clean --if-exists --dbname="$DATABASE_URL" <backup>`, run `npx prisma migrate deploy`, start the app, check `/api/health` and login.
- Archive registrations/results as CSV from the admin pages if required.

## Session operations

- Create a session on `/admin/sessions`; the pass code is shown once in the admin UI.
- Start `live`, pause/resume as needed; the server owns the timer. Stopping ends the session, finalizes quiz drafts, computes results as `pending`, and locks teams when registration is closed.
- Admin reviews and publishes results on `/admin/results`. Nothing is public until published.
- Judge0 outage: code Run/Submit fails but quiz/typing continue. Check `docker compose ps` and `curl http://localhost:2358/languages`, restart the compose stack, then retry submissions. Do not publish results until code submissions are complete.

## Result reprocessing

- Use "Recompute" on `/admin/results` (admin-only server action). Recompute preserves manual edits and published status.

## Host rebuild

- Install OS/packages, restore `.env` (mode 600), clone repo, `npm ci`, restore the latest dump, `npx prisma migrate deploy`, start Judge0 and the app services, then run the health and login smoke tests. RTO/RPO targets (4 h / 24 h) are objectives, not guarantees.

## Deployment profile: promotion + player registration only

Use this profile when the site is deployed for public promotion, event details, and player registration only. **Do not run live digital arena/session operations** until the Arena Ops revision is implemented and validated.

- Config: `Dockerfile`, `docker-compose.yml`, `.env.docker.example` (Docker), or `deploy/tech-literacy-day.service`, `deploy/nginx.conf.example` (systemd)
- Detailed checklists: `docs/deployment-promotion-registration.md`, `docs/deployment-docker.md`
- Required: migrations, `npm run build`, `npm run db:seed`, admin bootstrap, health check, registration smoke test.
- Not required for this profile: Judge0 public exposure, arena session ops, `npm run db:seed:arena`.

## Pre-event checklist

- [ ] OS/firewall updated; only required app/proxy ports open; Judge0 not exposed publicly.
- [ ] Node/PostgreSQL/Docker versions pinned; services enabled on boot.
- [ ] `.env` mode 600; secrets set; production URLs correct; `BETTER_AUTH_SECRET` strong.
- [ ] DB migrated; admin accounts ready; 6 events seeded/published.
- [ ] Backup scheduled and test restore completed.
- [ ] Health checks and systemd restart verified.
- [ ] Promotion + registration smoke test passed (signup/login/signout/register/dashboard/event pages/mobile).
- [ ] Arena ops explicitly disabled/not announced; no live sessions started.

## Operational check record

Run a real check on the target host with throwaway accounts: signup/login → register → join session → run/submit a code challenge → quiz autosave/final submit → typing submit → exit → stop session → review/publish → leaderboard. Record quiz autosave/final submit → typing submit → exit → stop session → review/publish → leaderboard. Record date, host, observed health output, Judge0 response time and resource usage here before the event.

_Not yet executed on the target host in this repository._
