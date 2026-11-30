# Deploy Agent Instructions — 7-event/codequest + team-on-event-page

Target: production deploy host (promotion/registration profile, app+db). Do not use arena/Judge0 profile.

## 1) Pull and rebuild
```bash
git fetch origin main
git checkout main
git pull --ff-only origin main
docker compose up -d --build db app
```

## 2) Refresh env (do not reuse stale env)
Ensure deploy host `.env` is current with required vars (see `.env.docker.example`). Verify/set at least:
- `DATABASE_URL` (points to intended prod DB)
- `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL` (public prod URLs)
- `BETTER_AUTH_SECRET`, `POSTGRES_*`

Do not paste secrets into logs. If `.env` changed, recreate app: `docker compose up -d --force-recreate app`.

## 3) DB migrate + seed (required for missing CODEQUEST/7th event)
```bash
docker compose exec app npx prisma migrate deploy
docker compose exec app npm run db:seed
```
Seed is idempotent/upsert from `lib/event-seed-data.ts`; it adds/updates the 7 confirmed events.

## 4) Verify
```bash
curl -sf http://localhost:${APP_PORT:-3000}/api/health
```
Then smoke-check:
- Homepage intro shows `01—07` / “Seven events…” and 7 main event sections + fun-events section.
- `/events` shows 7 rows including `codequest`.
- `/events/codequest` and `/events/lackathon`: team create/register/manage on event page; unauth shows “Login to register”.
- `/dashboard` (auth): team details read-only, “Manage on event page →”.

## 5) Scope
- Do **not** run `npm run db:seed:arena`.
- No destructive DB actions.
