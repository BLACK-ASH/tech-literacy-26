# Docker Deployment

This repo now includes a root `Dockerfile` and `docker-compose.yml` for multi-service deployment.

## Services

- `app`: Next.js app (runs `prisma migrate deploy` on start, then `next start`).
- `db`: PostgreSQL for the app.
- `judge0-server`, `judge0-workers`, `judge0-db`, `judge0-redis`: optional Judge0 stack under compose profile `arena`.

## Promotion + Registration Only (recommended now)

Arena/session ops are still WIP. Deploy only app+db:

```bash
cp .env.docker.example .env
# edit .env: set strong BETTER_AUTH_SECRET, POSTGRES_PASSWORD, public URLs
docker compose up -d --build db app
docker compose exec app npm run db:seed
curl -s http://localhost:${APP_PORT:-3000}/api/health
```

Do **not** run `npm run db:seed:arena` in production.

## With Judge0/Arena Profile (not recommended until arena ops revision is complete)

```bash
cp deploy/judge0/.env.example deploy/judge0/.env
# edit deploy/judge0/.env with strong passwords/tokens
docker compose --profile arena up -d --build
docker compose exec app npm run db:seed
```

Keep Judge0 bound to localhost (`127.0.0.1:${JUDGE0_PORT:-2358}`) as configured.

## Notes

- OpenCode skills/plugins are development-only; not required in containers.
- No root docker-compose existed before; this adds it.
- Before public announcement, complete smoke tests in `docs/deployment-promotion-registration.md`.
- This profile is for promotion/details/registration; do not run live arena sessions yet.
