# Tasks

## 1. Authored event content foundation

- [x] 1.1 Owner `opencode/big-pickle`; depends on none; blocking decisions none; affected files `tests/event-details-content.test.ts`, `lib/event-details-content.ts`; write failing tests first, then add a typed record for the six canonical slugs with ordered sections whose facts come only from `EVENTS_DETAILS.md`; verify each slug has sections, no placeholder text, and no invented fixed scoring values; review the copy against the source document and record the test command and result before marking done.

## 2. Narrow roster data contract

- [x] 2.1 Owner `opencode/big-pickle`; depends on 1.1; blocking decisions none; affected files `tests/event-details-roster.test.ts`, `lib/event-page-data.ts`; write failing tests first, then extend `EventDetailData` with `registeredPlayers: { id: string; playerName: string }[]` from active registrations selecting only `player.playerName`; verify tests assert the shape and absence of `fullName`, email, roll number, user id and status details; review the query select list and record evidence before marking done.

## 3. Shared rendering components

- [x] 3.1 Owner `opencode/big-pickle`; depends on 1.1; blocking decisions none; affected files `tests/event-detail-sections.test.ts`, `components/event-details/event-detail-sections.tsx`; write failing tests first, then implement a renderer that outputs ordered headings, paragraphs and lists with readable article markup; verify tests cover section order and list types; review semantic heading structure and record evidence before marking done.
- [x] 3.2 Owner `opencode/big-pickle`; depends on 2.1; blocking decisions none; affected files `tests/event-roster.test.ts`, `components/event-details/event-roster.tsx`; write failing tests first, then implement the public roster with names only and a neutral empty state; verify names render, the empty state renders, and sensitive fields are absent from rendered output; review public text and record evidence before marking done.

## 4. Detail shell integration

- [x] 4.1 Owner `opencode/big-pickle`; depends on 3.1, 3.2; blocking decisions none; affected files `components/event-details/code-rush-detail.tsx`, `components/event-details/bug-hunt-detail.tsx`, `components/event-details/quiz-arena-detail.tsx`, `components/event-details/keyboard-ninjas-detail.tsx`, `components/event-details/ui-battle-detail.tsx`, `components/event-details/lackathon-detail.tsx`, `components/event-details/event-detail-fallback.tsx`, `tests/event-details-shells.test.ts`; write failing source-contract tests first, then insert the shared article and roster into each shell while preserving art, accents, registration controls, login prompts, team links and announcements; verify all six routes render the new content and roster and that fallback also uses them; review each shell for identity preservation and record evidence before marking done.

## 5. Typography, spacing and motion cleanup

- [x] 5.1 Owner `opencode/big-pickle`; depends on 4.1; blocking decisions none; affected files `styles/event-details.css`, `tests/event-details-styles.test.ts`; write failing source-contract tests first, then add shared article typography, line length, spacing and mobile collapse rules without changing hero/art rules; verify tests assert the shared article and roster class rules and a 390px rule, and a browser check shows no horizontal overflow on all six detail pages; review desktop and mobile rendering and record evidence before marking done.
- [x] 5.2 Owner `opencode/big-pickle`; depends on 4.1; blocking decisions none; affected files `components/public/motion/use-scoped-motion.ts`, the six detail components in `components/event-details/`, `tests/event-details-motion.test.ts`; write a failing source-contract test for unsupported one-shot scroll-trigger options, then replace them with a supported configuration while preserving reveal timing; verify tests pass and browser checks show no motion-setup warnings or console errors on all six detail pages; review motion behavior and record evidence before marking done.

## 6. Integration validation

- [x] 6.1 Owner `opencode/big-pickle`; depends on 5.1, 5.2; blocking decisions none; affected files none; run `openspec validate event-details-readability`, `npm test`, `npm run lint`, `npm run build`, and `npm run test:e2e`; verify every command passes and record the exact output summary; run browser checks at 1440x900 and 390x844 for all six detail pages and report evidence for readable article sections, visible roster, no overflow and no console warnings before marking done.

## Workflow follow-up

- Archive the change after review and recorded validation.
- Do not merge; push to `git@github.com:BLACK-ASH/tech-literacy-26.git` after validation and review.

## Verification evidence

- 1.1 RED: `npx tsx --test tests/event-details-content.test.ts` → 0 pass / 2 fail (`ERR_MODULE_NOT_FOUND` for `lib/event-details-content`).
- 1.1 GREEN: `npx tsx --test tests/event-details-content.test.ts` → 2 pass / 0 fail.
- 1.1 Copy review: section facts were checked against `EVENTS_DETAILS.md`; unresolved scoring, penalty and content values are described as organizer-configured.
- 2.1 RED: `npx tsx --test tests/event-details-roster.test.ts` → 0 pass / 2 fail (missing roster contract and query).
- 2.1 GREEN: `npx tsx --test tests/event-details-roster.test.ts` → 2 pass / 0 fail.
- 2.1 Query review: `prisma.eventRegistration.findMany` selects only `id` and `player.playerName`; sensitive fields are absent from the select block.
- 3.1 RED: `npx tsx --test tests/event-detail-sections.test.ts` → 0 pass / 1 fail (`Cannot find module '../components/event-details/event-detail-sections'`).
- 3.1 GREEN: `npx tsx --test tests/event-detail-sections.test.ts` → 2 pass / 0 fail.
- 3.1 Markup review: renderer uses one `<article>`, ordered `<section>` blocks with `<h2>` headings, paragraphs, ordered steps and unordered bullets.
- 3.2 RED: `npx tsx --test tests/event-roster.test.ts` → 0 pass / 1 fail (`Cannot find module '../components/event-details/event-roster'`).
- 3.2 GREEN: `npx tsx --test tests/event-roster.test.ts` → 2 pass / 0 fail.
- 3.2 Privacy review: fixture included `fullName`, email, roll number, user id, registration id and status; rendered output contained only `playerName` values and the neutral empty state.
- 4.1 RED: `npx tsx --test tests/event-details-shells.test.ts` → 0 pass / 2 fail (missing shared article/roster wiring; condensed instruction panel still present).
- 4.1 GREEN: `npx tsx --test tests/event-details-shells.test.ts` → 2 pass / 0 fail.
- 4.1 Shell review: all six canonical shells and the fallback render the shared article and roster; hero art, accents, registration/login controls, team link and announcements remain present.
- 5.1 RED: `npx tsx --test tests/event-details-styles.test.ts` → 0 pass / 2 fail (missing shared article/roster CSS contract and 390px rule).
- 5.1 GREEN: `npx tsx --test tests/event-details-styles.test.ts` → 2 pass / 0 fail.
- 5.1 CSS review: added scoped `.detail-content`, article, roster, and 390px collapse rules in `styles/event-details.css` without altering hero/art rules.
- 5.2 RED: `npx tsx --test tests/event-details-motion.test.ts` → 0 pass / 1 fail (`once: true` found in detail motion hooks).
- 5.2 GREEN: `npx tsx --test tests/event-details-motion.test.ts` → 1 pass / 0 fail.
- 5.2 Motion review: replaced unsupported `once: true` scroll-trigger options with `toggleActions: "play none none none"` in all six canonical detail components, preserving durations/staggers/eases.
- 6.1 `openspec validate event-details-readability` → valid.
- 6.1 `npm test` → 55 pass / 0 fail.
- 6.1 `npm run lint` → no issues.
- 6.1 `npm run build` → success (existing Better Auth secret warnings and middleware deprecation warning).
- 6.1 `npm run test:e2e` → `E2E passed: homepage, session, scoring, review, leaderboard, publication, pages`.
- 6.1 Playwright browser checks at 1440x900 and 390x844 for all six slugs: article present, >=4 headings, roster visible, `overflow: false`, `issues: []`. Roster counts observed: code-rush/bug-hunt/tech-quiz-arena/keyboard-ninjas 3, ui-battle 1, lackathon 2.
- 6.1 Player-facing copy pass: removed organizer/admin preparation sections and rewrote digital-arena bullets in `lib/event-details-content.ts`; spec wording updated to "written for players"; `npx tsx --test tests/event-details-content.test.ts` → 2 pass.
