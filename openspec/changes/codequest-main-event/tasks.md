# Tasks

## 1. OpenSpec change

- [x] 1.1 Owner `opencode/big-pickle`; depends on none; blocking decisions none; affected files `openspec/changes/codequest-main-event/**`, `docs/superpowers/specs/2026-11-30-codequest-main-event-and-event-details-source-of-truth-design.md`, `docs/superpowers/plans/2026-11-30-codequest-main-event-and-event-details-source-of-truth.md`; write the proposal, delta spec, design and tasks before implementation; verify `openspec validate codequest-main-event` passes and record the observed result.

## 2. Seed, design registry and duration label

- [ ] 2.1 Owner `opencode/big-pickle`; depends on 1.1; blocking decisions none; affected files `tests/event-seed.test.ts`, `tests/event-design.test.ts`, `tests/codequest-data.test.ts`, `lib/event-seed-data.ts`, `lib/event-design.ts`, `lib/home-content.ts`; write failing seven-event and duration-label tests first, then add the CODEQUEST seed, identity and `formatEventDuration`; verify focused tests pass and record the command/result before marking done.

## 3. Public CODEQUEST art, section, index and homepage

- [ ] 3.1 Owner `opencode/big-pickle`; depends on 2.1; blocking decisions none; affected files `tests/event-art.test.ts`, `tests/home-sections.test.ts`, `tests/codequest-public.test.ts`, `components/public/event-art/codequest-art.tsx`, `components/public/home-sections/codequest-section.tsx`, `components/public/events-index.tsx`, `app/page.tsx`; write failing art/section/order/index tests first, then implement the art, section and wiring; verify all focused tests plus `tests/home-fun-events.test.ts` pass and record evidence.

## 4. CODEQUEST detail page and registration path

- [ ] 4.1 Owner `opencode/big-pickle`; depends on 2.1, 3.1; blocking decisions none; affected files `tests/event-details-shells.test.ts`, `tests/event-detail-back-link.test.ts`, `tests/event-details-motion.test.ts`, `tests/codequest-detail.test.ts`, `components/event-details/codequest-detail.tsx`, `app/events/[slug]/page.tsx`; write failing shell/route tests first, then add the detail shell and route; verify focused tests pass and record evidence.

## 5. Rewrite all detail copy from the source document

- [ ] 5.1 Owner `opencode/big-pickle`; depends on 1.1; blocking decisions none; affected files `tests/event-details-content.test.ts`, `lib/event-details-content.ts`; write failing seven-slug and grounded-phrase tests first, then rewrite all detail content from `EVENTS_DETAILS.md`; verify focused tests and the existing no-placeholder/no-fixed-scoring test pass and record evidence.

## 6. E2E expectations and full validation

- [ ] 6.1 Owner `opencode/big-pickle`; depends on 2.1, 3.1, 4.1, 5.1; blocking decisions none; affected files `tests/e2e.mjs`, `openspec/changes/codequest-main-event/tasks.md`; update seven-event order, slug loops and copy assertions, then run `npm test`, `npm run lint`, `npm run build`, `openspec validate codequest-main-event` and e2e against a seeded dev server; record exact commands and observed results before marking done.

## Workflow follow-up

- Archive the change after review and recorded validation.
- Do not merge or push without explicit approval.
