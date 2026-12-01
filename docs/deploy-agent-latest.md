# Deploy Agent Instructions — production (source of truth)

**Source of truth:** root `docker-compose.yml`. Use it as-is; do not substitute an old deploy config.
**Production port:** `21226` (`APP_PORT=21226`, container listens 3000 internally).
**Profile:** default app+db only. Do not enable `arena`/Judge0 profile.

## 0) Pre-deploy verify (record before changing)
```bash
git fetch origin main && git log --oneline -1 origin/main
docker compose ps
curl -sf http://localhost:21226/api/health || true
docker compose exec app node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.event.findMany({select:{slug:true,published:true},orderBy:{slug:'asc'}}).then(r=>{console.log('EVENTS',r.length,r);return p.\$disconnect()})"
docker compose exec app node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.eventRegistration.count().then(c=>{console.log('REGISTRATIONS',c);return p.\$disconnect()})"
```
Expected before fix: 6 events possible; registrations count must be noted and preserved.

## 1) Pull and rebuild
```bash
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

## 3) DB migrate + seed (required; safe for existing registrations)
```bash
docker compose exec app npx prisma migrate deploy
docker compose exec app npm run db:seed
```
`db:seed` runs event upserts only (by slug) from `lib/event-seed-data.ts`. It **adds missing events and updates event metadata**; it **does not delete** registrations, teams, users, submissions, or other rows. Do **not** run with `SEED_ARENA_USERS=true`.

## 4) Post-deploy verify (must pass before done)
```bash
curl -sf http://localhost:21226/api/health
docker compose exec app node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.event.findMany({select:{slug:true,published:true},orderBy:{slug:'asc'}}).then(r=>{console.log('EVENTS',r.length,r);return p.\$disconnect()})"
docker compose exec app node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.eventRegistration.count().then(c=>{console.log('REGISTRATIONS',c);return p.\$disconnect()})"
```
Pass criteria:
- Health returns success.
- `EVENTS 7` and includes `codequest` with `published:true`.
- `REGISTRATIONS` count is >= pre-deploy count (no registration loss).
- Homepage shows `01—07` / “Seven events…” and 7 main event sections.
- `/events` has 7 rows including `codequest`.
- `/events/codequest` and `/events/lackathon`: team create/register/manage on event page.
- `/dashboard`: team details read-only, “Manage on event page →”.

## 5) Scope
- Do **not** run `npm run db:seed:arena`.
- No destructive DB actions (`migrate reset`, `db push --force-reset`, volume deletion, dropping tables).
