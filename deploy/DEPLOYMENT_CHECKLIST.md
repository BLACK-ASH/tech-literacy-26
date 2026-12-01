# Deployment Checklist — TECH LITERACY DAY

Target branch: `main` (commit `c3455b5`). Deploy profile: promotion + player registration (default compose profile). Judge0/arena services are optional (`--profile arena`).

## 1. Code
- [ ] On deploy host: `git pull origin main`
- [ ] Rebuild and restart: `docker compose up -d --build db app`
  - Or (systemd profile): `npm ci && npm run build && systemctl restart tech-literacy-day`
- [ ] Confirm containers/services healthy: `docker compose ps` (db + app `healthy`)

## 2. Environment
- [ ] Refresh deploy-host `.env` from current `.env.docker.example` (do not reuse a stale env file).
- [ ] Verify required vars are set and non-default:
  - `BETTER_AUTH_SECRET` — strong random secret (≥32 chars). Current dev default `dev-secret-change-me` is NOT acceptable for prod.
  - `POSTGRES_PASSWORD` — strong DB password (not `change-me`).
  - `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` — production domain.
  - `APP_PORT` (default `21226`).
- [ ] Optional: `ADMIN_EMAILS` — comma/space-separated admin emails promoted on sign-in.
- [ ] Judge0 only if arena profile enabled: `JUDGE0_URL`, `JUDGE0_PORT`, `deploy/judge0/.env`.

## 3. Database
- [ ] Run migrations: `docker compose exec app npx prisma migrate deploy`
  - Latest migration: `20261201045654_add_team_phone`. No new migrations in this push.
- [ ] Seed content (idempotent upsert): `docker compose exec app npm run db:seed`
  - Seeds 7 published events, 4 arena contents.
  - **Caution:** seed deletes challenges without submissions before re-inserting. Safe for fresh/empty DB; on a DB with live submissions, challenges that have submissions are preserved, others replaced. Run only when content refresh is intended.
- [ ] If arena users needed: `SEED_ARENA_USERS=true npm run db:seed` (creates arena-player-1/2 + arena-admin, password `ArenaTest123!`).

## 4. Verification
- [ ] Health: `curl -fsS http://localhost:${APP_PORT:-21226}/api/health` → 200
- [ ] Key pages load (200): `/`, `/events`, `/results`, `/register`, `/login`
- [ ] Expected seeded counts (spot-check via admin or DB):
  - code-rush: 18 challenges (6 easy / 6 medium / 6 hard)
  - bug-hunt: 18 challenges (6 easy / 6 medium / 6 hard)
  - tech-quiz-arena: 65 quiz questions (no social-media questions)
  - keyboard-ninjas: 24 typing passages
- [ ] Results page groups published results by event with rank cards.
- [ ] Quiz arena sidebar shows per-question status colors and round progression (easy→R1, medium→R2, hard→R3).

## 5. Scope / risk
- [ ] Judge0/arena profile excluded by default. Enable only with `docker compose --profile arena up -d` when arena events are live.
- [ ] Do NOT expose Judge0 publicly; keep bound to `127.0.0.1:2358`.
- [ ] Nginx reverse proxy: use `deploy/nginx.conf.example`, set `client_max_body_size 10m`.
- [ ] BETTER_AUTH_SECRET low-entropy warning must be resolved in prod (use `openssl rand -base64 32`).
- [ ] No data-destructive actions beyond idempotent seed. Avoid `prisma migrate reset` in production.
