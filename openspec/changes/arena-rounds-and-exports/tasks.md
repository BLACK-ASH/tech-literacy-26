# Tasks

## 1. Round selection and completion helpers

- [x] 1.1 Add deterministic per-session round selection. Owner: `arena-rounds-implementer` (controller). Dependencies: none. Blocking decisions: none — `order = (round - 1) * 1000 + index` and hashing are fixed by the design. Affected files: `lib/arena-rounds.ts`, `tests/arena-rounds.test.ts`. Verification: `npx tsx --test tests/arena-rounds.test.ts` passes for round grouping, per-round caps, deterministic selection per session, different sessions, and singletons. Testing/review requirements: write failing tests first; record RED/GREEN evidence.
- [x] 1.2 Add completion readiness used by the finish endpoint. Owner: `arena-rounds-implementer`. Dependencies: 1.1. Blocking decisions: none — selecting the same rounds as the arena is required. Affected files: `lib/arena-completion.ts`, `tests/arena-finish.test.ts`. Verification: tests show missing challenges, questions, and passages block finish and complete work allows it. Testing/review requirements: pure-helper tests plus source checks for the endpoint.

## 2. Static content

- [x] 2.1 Author nine Code Rush challenges with starter code across three rounds. Owner: `arena-content-author` (controller). Dependencies: 1.1. Blocking decisions: none — three per round and JavaScript starter are fixed. Affected files: `prisma/arena-content/code-rush.json`. Verification: `npx tsx --test tests/arena-content.test.ts` and a fixture count check show three rounds, increasing points, and JavaScript starter code.
- [x] 2.2 Author nine Bug Hunt challenges with faulty code across three rounds. Owner: `arena-content-author`. Dependencies: 1.1. Blocking decisions: none. Affected files: `prisma/arena-content/bug-hunt.json`. Verification: fixture checks show three rounds, increasing points, faulty JavaScript, and at least one hidden test.
- [x] 2.3 Author 54 quiz questions (18 per round) and six typing passages (two per round, increasing length). Owner: `arena-content-author`. Dependencies: 1.1. Blocking decisions: none — 15 drawn from 18 and 1 drawn from 2 are fixed by the design. Affected files: `prisma/arena-content/tech-quiz-arena.json`, `prisma/arena-content/keyboard-ninjas.json`. Verification: fixture validation passes and counts/order ranges match the round convention.
- [x] 2.4 Seed a fresh manual-test database once. Owner: `arena-db-seeder`. Dependencies: 2.1–2.3. Blocking decisions: the existing manual DB had scored data, so the owner approved a separate fresh DB instead of reseeding it. Affected files: none in git. Verification: precheck of `techliteracy` showed 1 submission, 4 results and 5 sessions; created `techliteracy_arena_rounds`, applied 4 migrations, seeded arena users, and postchecked 9 code-rush challenges, 9 bug-hunt challenges, 54 quiz questions, 6 typing passages, 3/3/3, 18/18/18 and 2/2/2 round counts with 0 submissions/results.

## 3. Arena clients and finish flow

- [x] 3.1 Add Finish Arena component and endpoint. Owner: `arena-finish-implementer`. Dependencies: 1.2. Blocking decisions: none — finish is per participant. Affected files: `components/finish-arena.tsx`, `app/api/arena/[sessionId]/finish/route.ts`, `lib/results.ts`, `lib/rate-limit.ts`, `tests/arena-finish.test.ts`. Verification: focused tests and source checks show completion validation, quiz finalization, participant status `finished`, per-participant result computation, session left live, and audit logging.
- [x] 3.2 Load starter/faulty code and rounds in the code/debug client. Owner: `arena-rounds-implementer`. Dependencies: 1.1, 2.1, 2.2, 3.1. Blocking decisions: none. Affected files: `app/arena/[sessionId]/page.tsx`, `app/api/arena/[sessionId]/challenges/route.ts`, `components/arena-client.tsx`. Verification: source/helper tests show three round groups, starter/faulty loading with draft precedence, completed-challenge tracking, and Finish Arena readiness.
- [x] 3.3 Add quiz rounds and Finish Arena. Owner: `arena-rounds-implementer`. Dependencies: 1.1, 2.3, 3.1. Blocking decisions: none. Affected files: `app/api/arena/[sessionId]/quiz/route.ts`, `components/quiz-client.tsx`. Verification: 15 questions per round, per-round navigation, autosave retention, final submit, and Finish Arena readiness.
- [x] 3.4 Add Finish Arena to typing and serve one selected passage per round. Owner: `arena-rounds-implementer`. Dependencies: 1.1, 2.3, 3.1. Blocking decisions: none. Affected files: `app/api/arena/[sessionId]/typing/route.ts`, `components/typing-client.tsx`. Verification: three selected passages, existing three-round behavior preserved, Finish Arena appears after the summary.

## 4. Admin tables and exports

- [x] 4.1 Convert final result review and details to tables sorted by points. Owner: `admin-results-implementer`. Dependencies: none. Blocking decisions: none — table output is required. Affected files: `app/admin/results/page.tsx`, `app/admin/results/[id]/page.tsx`. Verification: `npx tsx --test tests/result-review-publication.test.ts` plus source checks show semantic tables, score-descending order, existing review/publish/recompute controls, and details links.
- [x] 4.2 Add CSV helper and admin export routes. Owner: `admin-exports-implementer`. Dependencies: none. Blocking decisions: none — CSV with formula-injection protection is fixed. Affected files: `lib/csv.ts`, `app/api/admin/registrations/export/route.ts`, `app/api/admin/results/export/route.ts`, `app/admin/registrations/page.tsx`, `app/admin/results/page.tsx`, `tests/csv-export.test.ts`. Verification: helper tests cover escaping and formula prefixes; source checks cover admin guards, filters, content type, and links.

## 5. Integration verification

- [x] 5.1 Run the full verification and record evidence. Owner: `integration-verifier`. Dependencies: 1–4. Blocking decisions: none — browser smoke is manual by the owner. Affected files: none. Verification: run focused tests, `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `openspec validate arena-rounds-and-exports --strict`; record exact output; confirm the database content counts. Testing/review requirements: request whole-change review, apply findings, and leave all changes unstaged.

## Completion evidence

- `npm test`: 262 pass, 0 fail before pulling `origin/main`; 293 pass, 0 fail after pulling `origin/main`.
- `npm run lint`: clean.
- `npx tsc --noEmit`: clean.
- `npm run build`: clean.
- `openspec validate arena-rounds-and-exports --strict`: valid.
- `scripts/agentic-doctor.sh`: READY, authenticated provider, usable model available.
- Fresh DB `techliteracy_arena_rounds` seeded; dev server on `http://localhost:3001` responds 200 for `/api/health` and `/login`.
- Dev-server refresh loop: stale Turbopack HMR cache repeatedly emitted `restart` updates for the runtime chunk list, so the client called `self.location.reload()`. Fixed operationally by stopping the 3001 dev server, deleting the ignored `.next` cache, and restarting with the same env. A 15-second WebSocket probe after the clean restart showed 0 `restart` messages, and no new browser reload logs appeared.

## Workflow follow-up

- Archive after review, validation, and owner confirmation.
- Do not run `npm run db:seed` against a DB with scored sessions without explicit owner approval.
