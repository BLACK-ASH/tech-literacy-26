## Context

See `proposal.md` for motivation and `docs/superpowers/specs/2026-11-30-json-driven-arena-design.md` for the approved short design. The repository already has three arena clients but routes all sessions to the generic code arena. Content is stored in `Challenge`, `TestCase`, `QuizQuestion`, `TypingPassage`, and `ScoringConfig` tables and authored through `app/admin/challenges/page.tsx`. There is no published capability spec; this change introduces `arena-experience`.

## Goals / Non-Goals

Goals: four JSON content sources with marks, deterministic seed replacement, correct per-event routing and wrong-URL guards, exclusion of non-arena events, removal of the admin authoring page, fullscreen on successful entry, and best-effort inspect deterrents.

Non-Goals: schema migration, new dependency, runtime JSON editor/upload, admin console or session-history work, public event page changes, auth/pass-code changes, session lifecycle changes, reliable DevTools lockdown, and browser smoke against the live manual-test database without permission.

## Decisions

- **Repo JSON as source of truth:** add `prisma/arena-content/<slug>.json` for `code-rush`, `bug-hunt`, `tech-quiz-arena`, and `keyboard-ninjas`. Use `lib/arena-content.ts` with the existing Zod dependency to validate shape and marks. Alternative: admin textarea/upload; rejected because the owner chose repo JSON and no new authoring UI.
- **Seed into existing models:** extend `prisma/seed.ts` with `seedArenaContent()` after `seedEvents()`. It deletes existing content rows for only the four event IDs, upserts stable `seed:<slug>:<kind>:<n>` rows, replaces test cases, and upserts fixed scoring settings. Existing arena-user seeding stays opt-in. Alternative: new schema; rejected because no migration is allowed and existing scorers already understand these tables.
- **Fixed scoring settings:** JSON-backed events get `partialCreditMode: "ratio"`, `penaltyPerFailure: 2`, `quizNegativeMarking: 0`, `leaderboardVisible: true`. Typing continues to use WPM/accuracy with no separate marks field. Alternative: per-file scoring overrides; rejected as unnecessary flexibility for deterministic fixtures.
- **Routing helper and guards:** add `lib/arena-routing.ts` mapping event slug to arena path. Use it in `app/join/page.tsx` and `app/dashboard/page.tsx`; add guards to `app/arena/[sessionId]/page.tsx`, `app/quiz/[sessionId]/page.tsx`, and `app/typing/[sessionId]/page.tsx` so mismatched slugs redirect. Alternative: leave existing pages and rely on manual URLs; rejected because it is the root cause of the reported problem.
- **Non-arena events:** `app/admin/sessions/page.tsx`, `app/admin/actions.ts`, and `app/api/admin/sessions/route.ts` reject UI Battle and Lackathon arena sessions. Join/dashboard show no arena entry for them. Public event details and registration remain unchanged.
- **Admin authoring removal:** delete `app/admin/challenges/page.tsx` and remove the nav item from `lib/admin-navigation.ts`. Server actions and admin APIs remain temporarily for compatibility; no new UI points to them.
- **Fullscreen:** request only after successful join/check-in and only in a click-driven client action; denial is non-blocking. Alternative: request on page load; rejected because browsers require user activation and failed logins must not trigger fullscreen.
- **Inspect deterrents:** add context-menu and common DevTools shortcut suppression inside the live arena only. Do not use window-size/timing heuristics or automatically disqualify from these signals. Existing server-side hidden-test and correct-option filtering remains the real protection.
- **Verification:** unit tests for loader/validator and routing; source tests for session rejection, nav/page removal, fullscreen wiring, and deterrent markers; full lint/typecheck/build/test suite. Focused tests own their assertions; integration task only checks the combined tree.

## Risks / Trade-offs

- Seeded content replacement destroys manually authored content for the four arena events → owner explicitly chose JSON-only replacement; document it in the seed log and tests.
- Reseeding replaces challenge and quiz questions with their marks, and `lib/results.ts` recomputes from current marks rather than stored score snapshots → the seed itself does not touch stored results, but reseeding after scored sessions can change later recomputed results and ranks. Do not reseed after real scoring sessions. Snapshot-based protection requires a schema change and is out of scope.
- Deterministic fixture questions are small test data, not real competition content → acceptable for testing; real content requires editing JSON files.
- Fullscreen requires user activation and can be denied → entry proceeds without fullscreen; no error state.
- DevTools deterrents are bypassable → do not claim a security boundary; rely on server-side secret filtering.
- Removing the Challenges page reduces admin flexibility → backend APIs remain temporarily, and a later change may remove them.

## Migration Plan

No data migration is added. Running `npm run db:seed` replaces only the four arena events' content rows with JSON fixtures. Existing sessions, participants, submissions, and stored results are not deleted or rewritten by the seed. However, challenge and quiz marks are replaced, and `lib/results.ts` recomputes from current marks rather than stored score snapshots, so reseeding after scored sessions can change results and ranks on later recomputes. Do not reseed after real scoring sessions; snapshot-based protection requires a schema change and is out of scope. Rollback is a code revert plus reseeding from prior content if needed, with the same caution.

## Open Questions

None. Content is test fixture content by owner-approved decision.

## File Ownership and Shared Files

- New files: `lib/arena-content.ts`, `lib/arena-routing.ts`, `prisma/arena-content/*.json`, and focused tests.
- Modified shared admin files: `lib/admin-navigation.ts`, `app/admin/sessions/page.tsx`, `app/admin/actions.ts`, and `app/api/admin/sessions/route.ts`; only arena-eligibility and nav/page removal changes.
- Modified player surfaces: `app/join/page.tsx`, `app/dashboard/page.tsx`, and the three arena pages; only routing/guards/fullscreen wiring.
- Deleted: `app/admin/challenges/page.tsx`.
