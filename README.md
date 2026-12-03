# TECH LITERACY DAY

A permanent, read-only proof-of-work archive of TECH LITERACY DAY, built with Next.js and
exported as a static site for Vercel.

The seven event pages, cinematic homepage, SVG artwork, GSAP motion, player dashboard snapshots,
admin snapshots and the archived login/signup designs are preserved. Registration, authentication,
live arena sessions, code execution and all database access have been removed.

## Commands

```bash
npm ci
npm run dev      # development
npm run lint
npm test
npm run build    # static export in out/
npm start        # serve out/ locally
```

No runtime environment variables are required. The site is generated at build time from the typed
constants in `data/`.

## Data

`data/` contains real production records converted once by `scripts/export-static-data.py`.
The exporter reads the production PostgreSQL database without modifying it, excludes private
fields and staff-only participation, validates relationships and counts, and writes
`docs/static-migration-data-report.md`.

The encrypted database backup stays in the gitignored `backups/` directory and is never part of the
build or deployment.

## Deployment

Vercel detects the Next.js app and runs `npm run build`; `next.config.ts` sets
`output: "export"`, so the deployable artifact is the static `out/` directory. See
`docs/static-migration-report.md` for the migration verification record.
