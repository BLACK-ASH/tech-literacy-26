# Tasks

## 1. Event publishing data foundation

- [x] 1.1 Owner `opencode/big-pickle`; depends on none; affected files `prisma/schema.prisma`, `prisma/migrations/*_add_event_published/migration.sql`, `lib/event-seed-data.ts`, `prisma/seed.ts`, `package.json`, `tests/event-seed.test.ts`; add `Event.published Boolean @default(true)`, migrate, and seed the six confirmed events by slug with `published: true` using only `EVENTS_DETAILS.md` facts; verify migration, seed, and tests.
- [x] 1.2 Owner `opencode/big-pickle`; depends on 1.1; affected files `app/page.tsx`; query only `published: true` events for the homepage; verify unpublished events are excluded.

## 2. Motion dependency and base visual system

- [x] 2.1 Owner `opencode/big-pickle`; depends on none; affected files `package.json`, `package-lock.json`; add `gsap`; verify install and build.
- [x] 2.2 Owner `opencode/big-pickle`; depends on 2.1; affected files `app/globals.css`; define tokens, base public styles, responsive rules, and reduced-motion overrides; verify lint/build.

## 3. Shared navigation and content helpers

- [x] 3.1 Owner `opencode/big-pickle`; depends on 2.1; affected files `lib/home-content.ts`, `tests/home-content.test.ts`; define approved copy, navigation links, and schedule helpers; verify tests.
- [x] 3.2 Owner `opencode/big-pickle`; depends on 3.1, 2.2; affected files `components/public/nav-overlay.tsx`, `app/layout.tsx`; provide animated full-screen navigation; verify links and reduced motion.

## 4. Homepage visual redesign

- [x] 4.1 Owner `opencode/big-pickle`; depends on 3.2; affected files `lib/event-design.ts`, `tests/event-design.test.ts`; define visual metadata for six events with accents, numbers, approved taglines, art kinds, and detail arrangements; verify tests assert six distinct designs and no operational facts duplicated from the database.
- [x] 4.2 Owner `opencode/big-pickle`; depends on 4.1; affected files `components/public/motion/use-scoped-motion.ts`, `components/public/event-art/*`, `styles/event-sections.css`, `app/layout.tsx`; build the shared motion hook and six custom CSS/SVG art components with scoped styles; verify lint/build and a browser check shows artwork visible on all six sections.
- [x] 4.3 Owner `opencode/big-pickle`; depends on 4.2; affected files `components/public/home-sections/*`, `components/public/home-hero.tsx`, `components/public/home-intro.tsx`, `components/public/home-schedule.tsx`, `components/public/home-final-cta.tsx`, `components/public/home-footer.tsx`, `app/page.tsx`; replace featured/grid with six authored full-screen event sections and polish hero/intro/schedule/CTA/footer; verify `/` renders the new section order, six CTA links, and no featured/grid components remain.
- [x] 4.4 Owner `opencode/big-pickle`; depends on 4.3; affected files `tests/home-sections.test.ts`, `tests/e2e.mjs`; update section-order and homepage assertions; verify tests and E2E pass after restart.

## 5. Event detail visual redesign

- [x] 5.1 Owner `opencode/big-pickle`; depends on 4.1; affected files `lib/event-page-data.ts`, `components/event-details/*`, `styles/event-details.css`, `app/layout.tsx`; build the shared server loader and six authored detail components with distinct hero, arrangement, artwork, typography, registration, rules, instructions, and announcements; verify each route renders database facts and registration state.
- [x] 5.2 Owner `opencode/big-pickle`; depends on 5.1; affected files `app/events/[slug]/page.tsx`; dispatch confirmed slugs to their authored detail component with a minimal fallback; verify all six URLs return 200 and unknown slugs remain handled.
- [x] 5.3 Owner `opencode/big-pickle`; depends on 5.2; affected files `tests/event-details.test.tsx`, `tests/e2e.mjs`; add assertions for distinct detail designs, database facts, registration entry points, and later route removal; verify tests and E2E pass.

## 6. Visual verification and documentation

- [x] 6.1 Owner `opencode/big-pickle`; depends on 5.3; affected files `docs/runbook.md`, `docs/superpowers/specs/2026-11-29-public-visual-redesign-design.md`; document the visual system and seed requirements; update OpenSpec artifacts; verify `openspec validate landing-page-refresh`.
- [x] 6.2 Owner `opencode/big-pickle`; depends on 6.1; affected files none; capture and visually inspect full-page and section screenshots at 1440px and 390px for `/` and all six detail pages; fix obvious visual problems; verify no overflow, reduced-motion visibility, animation activity, and cleanup.
- [x] 6.3 Owner `opencode/big-pickle`; depends on 6.2; affected files none; run `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`, and `openspec validate landing-page-refresh`; verify all pass with no console errors and report evidence.

## 7. Events index and route removal

- [x] 7.1 Owner `opencode/big-pickle`; depends on 6.3; affected files `app/events/page.tsx`, `styles/events-index.css`, `app/layout.tsx`, `tests/events-index.test.ts`; redesigned `/events` as an editorial program index with six canonical published-event rows, event accents, CSS/SVG art crops, database facts, and detail links; verified tests, lint, build, and 390px/reduced-motion browser checks.
- [x] 7.2 Owner `opencode/big-pickle`; depends on 7.1; affected files `app/about/page.tsx`, `app/contact/page.tsx`, `lib/home-content.ts`, `tests/home-content.test.ts`, `tests/e2e.mjs`, documentation; removed the About and Contact pages, links, assertions, and documentation promises; verified `/about` and `/contact` return 404, other public routes work, and full validation passes.

## 8. Authenticated app visual alignment

- [ ] 8.1 Owner `opencode/big-pickle`; depends on 7.2; affected files `styles/app-stage.css`, `app/layout.tsx`, `tests/app-stage.test.ts`; define the shared authenticated stage tokens, typography, mono eyebrows, hairline panels, chips, action rows, dialogs, and responsive no-overflow rules with no animation; verify tests, lint, build, and a browser check at 1440px/390px.
- [ ] 8.2 Owner `opencode/big-pickle`; depends on 8.1; affected files `app/join/page.tsx`, `app/arena/[sessionId]/page.tsx`, `app/quiz/[sessionId]/page.tsx`, `app/typing/[sessionId]/page.tsx`, `components/arena-client.tsx`, `components/quiz-client.tsx`, `components/typing-client.tsx`, `components/session-guard.tsx`, `tests/arena-theme.test.ts`; apply event-accented stage styling to join, waiting, error, ended, live code, quiz, typing, warning, and exit screens without changing timers, autosave, Monaco, run/submit, scoring, or guard behavior; verify tests and a seeded-player browser join/live check.
- [ ] 8.3 Owner `opencode/big-pickle`; depends on 8.1; affected files `app/dashboard/page.tsx`, `components/profile-form.tsx`, `components/team-create-form.tsx`, `components/invite-form.tsx`, `components/invitation-actions.tsx`, `components/member-remove-button.tsx`, `tests/dashboard-theme.test.ts`; restyle the player dashboard as an editorial console with accent-marked registration rows while preserving all queries, forms, team actions, and links; verify authenticated render at 1440px/390px.
- [ ] 8.4 Owner `opencode/big-pickle`; depends on 8.1; affected files `app/admin/**/page.tsx`, shared admin form/list components as needed, `tests/admin-theme.test.ts`; apply the same stage language to admin screens without changing authorization, data, mutations, or session controls; verify admin routes at 1440px/390px.
- [ ] 8.5 Owner `opencode/big-pickle`; depends on 8.2, 8.3, 8.4; affected files `lib/event-page-data.ts`, `app/layout.tsx`, `app/page.tsx`, `components/public/events-index.tsx`, docs, and OpenSpec artifacts; fix unpublished detail-route access, duplicate `main-content` ids, and stale About/Contact promises; record rulings for review items intentionally not changed and verify tests/E2E/OpenSpec validation.
- [ ] 8.6 Owner `opencode/big-pickle`; depends on 8.5; affected files none; run `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`, and `openspec validate landing-page-refresh`; capture 1440px/390px browser evidence for dashboard, admin, join, and a seeded arena session with no console errors or horizontal overflow; report evidence before integration.

## Workflow follow-up

- Archive the change after review and full validation are recorded.
- Merge the feature branch into `dev` only after the user chooses integration.
