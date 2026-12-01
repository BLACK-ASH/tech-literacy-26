# Tasks

## 1. Remove Events page and move registration controls

- [x] 1.1 Remove the admin Events page/sidebar link and host registration controls on registrations. Owner: `nav-controller` (OpenCode controller). Dependencies: none. Affected files: deleted `app/admin/events/page.tsx`, `lib/admin-navigation.ts`, `app/admin/registrations/page.tsx`, `app/admin/actions.ts`, `app/api/admin/events/[id]/route.ts`, `tests/admin-events-fixed.test.ts`, `tests/admin-navigation.test.ts`, `tests/admin-shell.test.ts`, `tests/admin-theme.test.ts`. Verification: update tests first and show RED; implement; then `npx tsx --test tests/admin-events-fixed.test.ts tests/admin-navigation.test.ts tests/admin-shell.test.ts tests/admin-theme.test.ts && npm run lint && npx tsc --noEmit && npm run build` passes. Tests must assert the page file is gone, Events sidebar item is gone, canonical registration controls exist, only `registrationOpen` is written, PATCH 400 on no supported field, and canonical/405 behavior is unchanged. Testing/review requirements: record RED/GREEN output and self-review before marking done.
  - Evidence: RED failed on the missing canonical filter, absent `updateEventAction` form, stale `/admin/events` revalidation, absent PATCH 400 guard, and ten-item sidebar. After implementation, focused tests → 28/28 pass; `npm run lint` → no issues; `rm -rf .next && npx next typegen && npx tsc --noEmit` → clean; `npm run build` → success with no `/admin/events` route. A competing edit that duplicated a `registrations.map` block was found via `git diff`, reverted with `git checkout -- app/admin/registrations/page.tsx`, and cleanly reapplied.

## 2. Integration verification

- [x] 2.1 Verify the complete change on the final tree. Owner: `nav-controller` (OpenCode controller). Dependencies: 1.1. Verification: focused tests, `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `npm test` all pass. Browser smoke is skipped because the user is manually testing; record that limitation. Testing/review requirements: attach exact command outputs and a whole-change review verdict before marking done.
  - Evidence: `npx tsx --test tests/admin-events-fixed.test.ts tests/admin-navigation.test.ts tests/admin-shell.test.ts tests/admin-theme.test.ts` → 28/28 pass; `npm run lint` → no issues; `npx tsc --noEmit` → clean; `npm run build` → success, 25 static pages; `npm test` → 201/201 pass; `openspec validate static-events-registration --strict` → valid.
  - Browser smoke was skipped because the user is manually testing. The throwaway app remained live at `http://localhost:3001` with `/api/health` → 200.
  - Review verdict: no Critical or Important product findings. The Important ten-vs-nine spec conflict lived in the companion `admin-player-navigation` change and was fixed there. Minor accessibility finding fixed by adding a per-event aria-label to each registration Save button. Residual accepted risk: source-text structural tests are retained for the unchecked-checkbox and PATCH-guard wiring instead of adding new pure helpers, because the reviewed code paths showed no behavior defect.

## Workflow follow-up

- Archive the change after review requirements are satisfied.
- Verify the archived result.
