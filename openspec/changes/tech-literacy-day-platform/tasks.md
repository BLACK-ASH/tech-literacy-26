# Tasks

## 1. Project bootstrap
- [x] 1.1 Initialize Next.js + TypeScript project with Tailwind and base config; verify `npm run build` passes.
- [x] 1.2 Add Prisma schema and initial migration for core models; verify migration runs.
- [x] 1.3 Configure Better Auth with email/password and custom fields; verify signup/login.

## 2. Public website
- [x] 2.1 Implement homepage GSAP/CSS animated hero and sections; verify responsive render.
- [x] 2.2 Implement event detail pages, schedule, about, contact; verify routes.
- [x] 2.3 Implement published results page; verify only published results shown.

## 3. Player platform
- [x] 3.1 Implement player dashboard and profile; verify navigation.
- [x] 3.2 Implement event registration/cancellation; verify duplicate prevention.
- [x] 3.3 Implement Lackathon team management; verify invitations and lock rules.

## 4. Admin panel
- [ ] 4.1 Implement admin auth gate and dashboard; verify role protection.
- [ ] 4.2 Implement player/event/registration/team CRUD; verify audit logs.
- [ ] 4.3 Implement challenge and scoring config management; verify bulk import.

## 5. Digital sessions
- [ ] 5.1 Implement session CRUD and pass generation; verify creation does not start.
- [ ] 5.2 Implement waiting room and lifecycle controls; verify timer authority.
- [ ] 5.3 Implement multi-session and one-live-per-event enforcement; verify rejection.

## 6. Code competitions
- [ ] 6.1 Integrate Monaco editor and language selector; verify render.
- [ ] 6.2 Implement Run/Submit with Judge0; verify hidden tests not exposed.
- [ ] 6.3 Implement Code Rush and Bug Hunt scoring; verify penalties.

## 7. Quiz and typing
- [ ] 7.1 Implement Tech Quiz arena with autosave and final submit; verify auto-finalize.
- [ ] 7.2 Implement Keyboard Ninjas arena; verify WPM/accuracy.

## 8. Scoring and results
- [ ] 8.1 Implement result computation and ranking; verify tie-breaks.
- [ ] 8.2 Implement admin review and publication; verify pending before publish.
- [ ] 8.3 Implement leaderboards; verify player-name-only identity.

## 9. Anti-cheat and recovery
- [ ] 9.1 Implement monitoring and escalation; verify warnings.
- [ ] 9.2 Implement autosave and reconnection; verify restore.
- [ ] 9.3 Implement voluntary EXIT flow; verify submission.

## 10. Offline events
- [ ] 10.1 Ensure UI Battle/Lackathon info and registration; verify team flow.

## 11. Security and deployment
- [ ] 11.1 Implement rate limiting, validation, RBAC; verify authz tests.
- [ ] 11.2 Configure systemd, env, backups, runbook; verify startup on host.
- [ ] 11.3 Operational check with test accounts; verify end-to-end.

## 12. Testing and QA
- [ ] 12.1 Unit/integration tests for scoring and timer; verify pass.
- [ ] 12.2 E2E tests for key flows; verify pass.
- [ ] 12.3 Accessibility checks; verify keyboard/reduced motion.