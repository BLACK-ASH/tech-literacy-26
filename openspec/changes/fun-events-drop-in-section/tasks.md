# Tasks

## 1. Copy and standalone section

- [ ] 1.1 Owner `opencode/big-pickle`; depends on none; blocking decisions none; affected files `tests/home-fun-events.test.ts`, `lib/home-content.ts`, `components/public/home-sections/fun-events-section.tsx`; write a failing static-render test first, then add four exact copy constants sourced from the updated `EVENTS_DETAILS.md` and a prop-free server component using `landing-section` and `HomeReveal`; verify the section marker, accessible heading, exact copy, and absence of `/register`, `/events/`, `Register`, and `Sign up` links or prompts; record the `npx tsx --test tests/home-fun-events.test.ts` result before marking done.

## 2. Homepage placement and e2e order

- [ ] 2.1 Owner `opencode/big-pickle`; depends on 1.1; blocking decisions none; affected files `tests/home-fun-events.test.ts`, `app/page.tsx`, `tests/e2e.mjs`; write a failing source-order test first, then import and render `FunEventsSection` between `LackathonSection` and `HomeSchedule` and update the e2e expected `data-section` order and headline copy; verify the focused test run passes and record the command and result before marking done.

## 3. Integration validation

- [ ] 3.1 Owner `opencode/big-pickle`; depends on 2.1; blocking decisions none; affected files `openspec/changes/fun-events-drop-in-section/tasks.md`; run `openspec validate fun-events-drop-in-section`, `npm test`, `npm run lint`, `npm run build`, and `npm run test:e2e` with a local server on port 3001; verify every command exits `0`, record exact command summaries, and report the branch and worktree paths; do not merge or push without explicit approval.

## Verification evidence

Pending implementation.
