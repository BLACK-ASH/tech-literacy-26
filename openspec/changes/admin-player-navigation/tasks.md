# Tasks

## 1. Navigation helpers

- [x] 1.1 Implement and test the pure navigation helpers. Owner: `nav-helper-implementer` (OpenCode general subagent). Dependencies: none; blocking decisions: none — the approved design and spec fix the destinations and back contract. Affected files: `lib/admin-navigation.ts`, `tests/admin-navigation.test.ts`. Verification: `npx tsx --test tests/admin-navigation.test.ts && npm run lint` passes, asserting the exact nine admin destinations, active-section matching for nested control-room paths, and the three back destinations. Testing/review requirements: write the failing test first, record RED then GREEN output and a self-review of the helper diff before marking done.
  - Evidence: RED failed on trailing-slash active resolution and the Events-item count; GREEN `npx tsx --test tests/admin-navigation.test.ts` → 4/4 pass; `npm run lint` → no issues. The final nine-item contract is recorded in this change's spec/design after `static-events-registration` superseded the Events item.

## 2. Admin navigation shell

- [x] 2.1 Build and integrate the shared admin shell. Owner: `nav-shell-implementer` (OpenCode general subagent). Dependencies: 1.1; blocking decisions: none — 1.1 owns the helper contract. Affected files: `components/admin/admin-shell.tsx`, `app/admin/layout.tsx`, `app/admin/page.tsx`, `tests/admin-shell.test.ts`. Verification: `npx tsx --test tests/admin-shell.test.ts && npm run lint && npm run build` passes; tests assert the sidebar links, active marking, Back behavior, mobile collapse markers, layout wrapping, and removal of only the duplicate `/admin` navigation grid while stat cards remain. Testing/review requirements: write the failing test first, record RED/GREEN/lint/build output and a self-review confirming no auth/data/action or control-room behavior changes before marking done.
  - Evidence: GREEN `npx tsx --test tests/admin-shell.test.ts` → 6/6 pass after updating the expected count to nine; `npm run lint` → no issues; `npm run build` → success. Self-review confirmed server actions, auth, data queries, and the control room's 5s polling/confirm/score/announcement behavior are untouched.

## 3. Player Arena links

- [x] 3.1 Add persistent Arena links for signed-in players. Owner: `nav-player-implementer` (OpenCode general subagent). Dependencies: none; blocking decisions: none — links target `/join` and admins are excluded. Affected files: `components/public/nav-overlay.tsx`, `app/layout.tsx`, `app/dashboard/page.tsx`, `tests/player-navigation.test.ts`. Verification: `npx tsx --test tests/player-navigation.test.ts && npm run lint && npm run build` passes; tests assert the global-menu link appears only for signed-in non-admins, the dashboard header link appears only for non-admins, existing active-session buttons and NavOverlay GSAP stay intact, and no admin sees an Arena link. Testing/review requirements: write the failing test first, record RED/GREEN/lint/build output and a self-review confirming no route/auth/pass-code changes before marking done.
  - Evidence: GREEN `npx tsx --test tests/player-navigation.test.ts` → 4/4 pass; `npm run lint` → no issues; `npm run build` → success. Self-review confirmed no route, auth, pass-code, active-session button, or GSAP behavior changes.

## 4. Integration verification

- [x] 4.1 Verify the complete navigation change on the final tree. Owner: `nav-integration-verifier` (OpenCode controller). Dependencies: 1.1, 2.1, 3.1; blocking decisions: none. Affected files: none — verification only; any fix returns to its owning task. Verification: focused navigation tests, `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `npm test` all pass; a browser smoke at 1440x900 and 390x844 is performed if a running app is available, otherwise the limitation is recorded verbatim rather than claimed. Testing/review requirements: attach the exact command outputs and a whole-change review verdict to the change record before marking done.
  - Evidence: `npx tsx --test tests/admin-navigation.test.ts tests/admin-shell.test.ts tests/player-navigation.test.ts tests/admin-events-fixed.test.ts tests/admin-theme.test.ts` → 32/32 pass; `npm run lint` → no issues; `rm -rf .next && npx next typegen && npx tsc --noEmit` → clean; `npm run build` → success, 25 static pages, no `/admin/events` route; `npm test` → 201/201 pass; `openspec validate admin-player-navigation --strict` → valid.
  - Browser smoke at 1440x900 and 390x844 was skipped because the user is manually testing. The throwaway app remained live at `http://localhost:3001` with `/api/health` → 200.
  - Review verdict: no Critical product findings. The Important ten-vs-nine spec conflict was fixed in this change's proposal, spec, design, tasks, and the short design doc. Residual accepted risks: `router.back()` can leave the app when unrelated browser history exists (history-first behavior was explicitly chosen in the approved design), and source-text structural tests for checkbox/role wiring are retained instead of adding new pure helpers because the reviewed code paths showed no behavior defect.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
