# Deploy Agent Instructions — production (source of truth)

**Source of truth:** root `docker-compose.yml`. Use it as-is; do not substitute an old deploy config.
**Production port:** `21226` (`APP_PORT=21226`, container listens 3000 internally).
**Profile:** default app+db only. Do not enable `arena`/Judge0 profile.

## 1) Pull and rebuild
```bash
git fetch origin main
git checkout main
git pull --ff-only origin main
docker compose up -d --build db app
```

## 2) Refresh env (do not reuse stale env)
Copy/refresh deploy host `.env` from `.env.docker.example`. Required:
- `APP_PORT=21226`
- `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` = public production URL
- `DATABASE_URL` = intended production Postgres (compose default points to `db` service)
- `BETTER_AUTH_SECRET`, `POSTGRES_*` = strong secrets

Do not paste secrets into logs. If `.env` changed:
```bash
docker compose up -d --force-recreate app
```

## 3) DB migrate + seed (required; fixes missing 7th/CODEQUEST event)
```bash
docker compose exec app npx prisma migrate deploy
docker compose exec app npm run db:seed
```
Seed is idempotent upsert from `lib/event-seed-data.ts`; it ensures all 7 published events exist.

## 4) Verify
```bash
curl -sf http://localhost:21226/api/health
docker compose exec app node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.event.findMany({select:{slug:true,published:true},orderBy:{slug:'asc'}}).then(r=>{console.log(r);return p.\$disconnect()})"
```
Smoke-check:
- Homepage shows `01—07` / “Seven events…” and 7 main event sections.
- `/events` has 7 rows including `codequest`.
- `/events/codequest` and `/events/lackathon`: team create/register/manage on event page.
- `/dashboard`: team details read-only, “Manage on event page →”.

## 5) Scope
- Do **not** run `npm run db:seed:arena`.
- No destructive DB actions.
