# Static archive migration report

TECH LITERACY DAY was converted from a database-backed Next.js application into a permanent,
read-only static site that can be deployed to Vercel. Work was done on branch
`migration/static-vercel`, created from `main` without rewriting history.

## Preserved

- Cinematic homepage with all seven event sections and the dark violet identity.
- Seven event pages (`/events/[slug]`) with their original SVG artwork, GSAP/ScrollTrigger motion,
  rules, instructions, facts, rosters and announcements.
- Events index, schedule, results index, per-result pages and per-event leaderboards.
- Player dashboard snapshots for all 60 public players, including teams, pending invitations,
  announcements and published results.
- Admin snapshot (overview, players, registrations, teams, results, announcements).
- Original login and registration designs, now shown disabled with a read-only notice.
- About and contact pages written from facts already in the repository; no contact details were
  invented.
- Reduced-motion handling, keyboard focus styles, skip link and responsive layouts.

## Removed runtime

- All `app/api/**` route handlers, `middleware.ts` and every server action.
- Better Auth login/signup/session handling, Prisma/PostgreSQL clients, database seeding.
- Judge0 execution, Digital Arena, quiz and typing routes and clients.
- Socket.IO/reconnect/rate-limit/submission-lock infrastructure.
- Admin CRUD, session control room, audit log, registration exports and bulk import.
- Operational libraries and components, and their tests.
- Dependencies: Prisma, Better Auth, Monaco, Zod.

No database, authentication, execution or socket calls remain in the application code or the
static export.

## Data conversion

`scripts/export-static-data.py` read the production PostgreSQL database once via the running
container and wrote typed constants to `data/`. The source database was not modified.

| Record | Exported |
| --- | ---: |
| Events | 7 |
| Public players | 60 |
| Registrations | 170 |
| Teams | 15 |
| Announcements | 4 |
| Sessions | 4 |
| Published results | 85 |

Excluded: 3 staff registrations, 1 staff team membership, 1 staff invitation, 2 staff profiles,
and never-selected `AuditLog`, `Account`, `AuthSession`, `Verification`, challenge content,
submissions, quiz answers, test cases, typing passages and scoring configuration.

Excluded fields: emails, roll numbers, full names, images, password hashes, auth sessions,
verification tokens, team phone numbers, leader contact details, session pass codes, reviewer
notes, remarks, submissions and answers. The three announcement titles containing session pass
codes were rewritten with `pass code withheld`.

The exporter validated counts, every event/player/team/session/result relationship, and confirmed
that no email, roll number, phone number, pass code or password hash appears in the exported JSON.
Details: `docs/static-migration-data-report.md`.

## Build and verification

Commands were run in the existing Node 20 application image because the host shell has no Node
toolchain. Verification results:

- `npx next build` — static export, 171 pages generated, `out/` is 16 MB.
- `npx eslint` — 0 errors, 0 warnings.
- `npx tsx --test tests/*.test.ts` — 55 tests, 55 passed, 0 failed.
- Static server on `http://127.0.0.1:4173` — 169 HTML pages and 16 referenced assets returned
  HTTP 200; direct URLs without a trailing slash redirect as expected.
- Export scan — no email addresses, roll numbers, phone numbers, pass codes, password hashes,
  `DATABASE_URL`, Prisma, Better Auth, Judge0 or Socket.IO markers in `out/`.
- Playwright screenshots at 1440×1000 and 390×844 for home, events, event detail, results,
  schedule, dashboard, admin and login: no horizontal overflow, no broken images.

Screenshots were written to `/tmp/opencode/screens/` during verification and are not committed.

## Database backup

The existing production dump `backups/techliteracy-20261130T160015Z.dump` (59,419 bytes) was
encrypted with AES256 into `backups/techliteracy-20261130T160015Z.dump.gpg`. The passphrase file
`backups/.archive-key` is local only. Decryption reproduced the original SHA-256
`872a5182fe65086f3fd0b90250647d31294192f6c223e40dc1656a9024ae97a4`, and `pg_restore -l` listed
125 archive entries. The whole `backups/` directory is gitignored and is not part of the build.

## Deployment

`next.config.ts` sets `output: "export"`, `trailingSlash: true` and
`images.unoptimized: true`. `vercel.json` pins the Next.js framework and build command. No runtime
environment variables are required.

A Vercel Preview was not deployed: this environment has no Vercel CLI, no linked project and no
Vercel token. The repository is ready for the project owner to import it into Vercel; the build
produces a static `out/` directory.

## Known limitations

- `User.year` is free text in the source data (`FY`, `first year`, `2026-2027`, etc.) and is
  displayed verbatim.
- Exact session times and venues were never recorded (all `scheduleStart` values are null), so the
  schedule lists the seven-event lineup and durations instead of inventing times.
- Team phone numbers and leader contact details exist in the source database but are deliberately
  not published.
- The original Docker deployment files remain untouched because they contain pre-existing
  uncommitted work; they target the retired runtime and are not used by the static site.
