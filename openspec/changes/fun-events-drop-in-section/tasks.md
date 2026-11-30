# Tasks

## 1. Copy and standalone section

- [x] 1.1 Owner `opencode/big-pickle`; depends on none; blocking decisions none; affected files `tests/home-fun-events.test.ts`, `lib/home-content.ts`, `components/public/home-sections/fun-events-section.tsx`; wrote a failing static-render test first, then added four exact generic fun-activity copy constants and a prop-free server component using `landing-section`, `HomeReveal`, and the site's existing `intro-grid`/`intro-rule`/`intro-lead`/`intro-note` classes; verified the section marker, accessible heading, exact copy, and absence of `/register`, `/events/`, `Register`, `Sign up`, and CODEQUEST text. Evidence: `npx tsx --test tests/home-fun-events.test.ts` → RED on missing copy, then GREEN; `npx tsx --test tests/home-fun-events.test.ts tests/home-content.test.ts` → 4 tests passed; `npm test` → 63 tests passed.

## 2. Homepage placement and e2e order

- [x] 2.1 Owner `opencode/big-pickle`; depends on 1.1; blocking decisions none; affected files `tests/home-fun-events.test.ts`, `app/page.tsx`, `tests/e2e.mjs`; wrote a failing source-order test first, then imported and rendered `FunEventsSection` between `LackathonSection` and `HomeSchedule` and updated the e2e expected `data-section` order and headline copy. Evidence: `npx tsx --test tests/home-fun-events.test.ts tests/home-content.test.ts` → 4 tests passed; `npm test` → 63 tests passed.

## 3. Integration validation

- [x] 3.1 Owner `opencode/big-pickle`; depends on 2.1; blocking decisions none; affected files `openspec/changes/fun-events-drop-in-section/tasks.md`; ran all required commands and recorded the summaries below; branch `fun-events-drop-in-section` in worktree `/home/ashif/.local/share/opencode/worktree/77e4e6/fun-events-section` is ready for review. Did not merge or push; no explicit approval was given.

## Verification evidence

- `openspec validate fun-events-drop-in-section` → `Change 'fun-events-drop-in-section' is valid`
- `npm test` → 63 tests, 63 passed, 0 failed
- `npm run lint` → `ESLint: No issues found`
- `npm run build` → compiled successfully, TypeScript finished, 25/25 static pages generated, exit 0. Pre-existing warnings only: deprecated `middleware` convention and BetterAuth default-secret messages during static generation.
- `PORT=3101 npm run dev` → homepage `data-section` order observed as `hero, intro, event-code-rush, event-bug-hunt, event-tech-quiz-arena, event-keyboard-ninjas, event-ui-battle, event-lackathon, fun-events, schedule, cta, footer`
- `npm run test:e2e` with `E2E_BASE_URL=http://localhost:3101` → `E2E passed: homepage, session, scoring, review, leaderboard, publication, pages`
- User correction re-applied after review: CODEQUEST is a separate main event with Lackathon-style registration; the fun section uses generic copy and the site's editorial classes. Full validation was re-run after the correction: `npm test` → 63 passed; `npm run lint` → no issues; `npm run build` → success, 25/25 pages; `openspec validate fun-events-drop-in-section` → valid; e2e → passed.
