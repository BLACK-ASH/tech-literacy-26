# TECH LITERACY DAY

Next.js platform for TECH LITERACY DAY events and Digital Arena.

## Development

1. Copy `.env.example` to `.env` and fill values (`chmod 600 .env`).
2. Install dependencies: `npm ci`
3. Apply migrations: `npx prisma migrate deploy`
4. Run dev server: `npm run dev`
5. Build: `npm run build`
6. Lint: `npm run lint`

## Health

`GET /api/health` reports app, database and Judge0 status (503 only when the database is down).

## Deployment

Self-hosted Linux with systemd, native PostgreSQL and Judge0 in Docker. See `docs/runbook.md` for install, backups, restore, session operations and the pre-event checklist. Unit and Judge0 compose templates are in `deploy/`.
