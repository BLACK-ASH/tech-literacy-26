# Tasks

## 1. Root cause and reproduction

- [x] 1.1 Owner: OpenCode agent. Dependencies: none. Affected modules: `app/api/events/[id]/register/route.ts`, `app/dashboard/page.tsx`, `app/dashboard/teams/**`, `app/api/teams/**`, `components/team-create-form.tsx`, `components/invite-form.tsx`, `lib/participants.ts`, `prisma/schema.prisma`, `tests/**`. Trace solo registration, manage-team link, display-name search, invitation acceptance, and participation eligibility without editing production code; verify with a written evidence list citing exact files/lines and by reproducing the reported 404 route target. Evidence: `openspec/changes/fix-team-event-registration/root-cause.md`. Follow-up evidence: `tests/team-management.test.ts` also proves the dashboard offers team creation for users with no existing registration.

## 2. Team-only registration

- [x] 2.1 Owner: OpenCode agent. Dependencies: 1.1. Affected files: `app/api/events/[id]/register/route.ts`, new or existing server event helpers, `tests/**`. Write and run failing tests proving solo registration for a team event is rejected and team registration with a valid team is accepted; verify RED with `npx tsx --test tests/team-registration.test.ts` (3 failures: missing `isTeamEvent`/`teamRegistrationError`) before implementation.
- [x] 2.2 Owner: OpenCode agent. Dependencies: 2.1. Affected files: `app/api/events/[id]/register/route.ts`, `app/api/teams/route.ts`, `lib/teams.ts`, `tests/team-registration.test.ts`. Implemented server-side team-only validation, team creation now registers the leader, and existing UI already displays API errors; verified `npx tsx --test tests/team-registration.test.ts` (3 pass) and `npm test` (64 pass, 0 fail). Reviewed diff: no schema change, no unrelated files.

## 3. Manage-team destination

- [x] 3.1 Owner: OpenCode agent. Dependencies: 1.1. Affected files: `tests/team-management.test.ts`. Wrote failing tests for the manage-team destination and dashboard anchor; `npx tsx --test tests/team-management.test.ts` produced 2 expected assertion failures before implementation.
- [x] 3.2 Owner: OpenCode agent. Dependencies: 3.1. Affected files: `app/dashboard/page.tsx`, `components/event-details/lackathon-detail.tsx`, `components/event-details/event-detail-fallback.tsx`, `tests/team-management.test.ts`. Corrected the stale links to `/dashboard#teams` and added the `teams` section anchor; `npx tsx --test tests/team-management.test.ts` (2 pass) and `npm test` (66 pass, 0 fail). Grep found no runtime `/dashboard/teams` links left; only planning/documentation text remains.

## 4. Player search and unique selection

- [x] 4.1 Owner: OpenCode agent. Dependencies: 1.1. Affected files: `tests/team-player-search.test.ts`. Wrote failing tests for case-insensitive `playerName` search, stable ids, exclusion of selected ids, duplicate-id rejection, and empty-query behavior; `npx tsx --test tests/team-player-search.test.ts` produced 4 expected failures before implementation.
- [x] 4.2 Owner: OpenCode agent. Dependencies: 4.1. Affected files: `app/api/players/search/route.ts`, `lib/teams.ts`, `components/player-search.tsx`, `components/team-create-form.tsx`, `components/invite-form.tsx`, `app/api/teams/route.ts`, `app/api/teams/[id]/invitations/route.ts`, `app/dashboard/page.tsx`, `tests/team-player-search.test.ts`. Implemented authenticated name search, id-based selection, dedupe, team-create invitations, and invite dedupe/cap validation; `npx tsx --test tests/team-player-search.test.ts` (4 pass) and `npm test` (70 pass, 0 fail). Reviewed UI and server validation: no roll-number-only invites remain. Follow-up fix: `components/player-search.tsx` now searches while typing and shows `No players found`; `tests/player-search-ui.test.ts` (2 pass) plus full suite (77 pass, 0 fail), lint, and build pass after the change.

## 5. Eligibility with pending invitations

- [x] 5.1 Owner: OpenCode agent. Dependencies: 1.1, 2.2. Affected files: `tests/team-eligibility.test.ts`. Wrote failing tests for pending invitees, accepted members below min size, accepted members at min size, and individual events; `npx tsx --test tests/team-eligibility.test.ts` produced 4 expected failures before implementation.
- [x] 5.2 Owner: OpenCode agent. Dependencies: 5.1. Affected files: `lib/teams.ts`, `app/api/sessions/join/route.ts`, `app/arena/[sessionId]/page.tsx`, `app/api/invitations/[id]/accept/route.ts`, `tests/team-eligibility.test.ts`. Added one shared `teamParticipationError`/`teamParticipationErrorForPlayer` helper, wired it into join and arena access, and replaced duplicated max/min magic numbers; `npx tsx --test tests/team-eligibility.test.ts` (4 pass) and `npm test` (74 pass, 0 fail). Reviewed all callers.

## 6. Full validation and handoff

- [x] 6.1 Owner: OpenCode agent. Dependencies: 2.2, 3.2, 4.2, 5.2. Affected files: entire repository. Verified `npm test` (75 pass, 0 fail), `npm run lint` (ESLint: No issues found), `npm run build` (compiled successfully; 75 routes generated; only pre-existing middleware deprecation/default BetterAuth secret build-time logs), `openspec validate fix-team-event-registration --strict` (valid), `openspec status --change fix-team-event-registration` (4/4 artifacts complete), `git diff --check` (clean), and `openspec instructions apply` (state `ready`, 10/10 tasks complete). Review found and fixed the missing first-team entry point: dashboard now lists open published team events and offers team creation there; `npx tsx --test tests/team-management.test.ts` (3 pass).

## 7. Team identity and status visibility

- [x] 7.1 Owner: OpenCode agent. Dependencies: 1.1, 2.2, 4.2, 5.2. Affected files: `tests/team-visibility.test.ts`. Wrote four failing tests for the shared summary helper, event detail rendering, team creation details, and dashboard team visibility; `npx tsx --test tests/team-visibility.test.ts` produced 4 expected failures before implementation.
- [x] 7.2 Owner: OpenCode agent. Dependencies: 7.1. Affected files: `components/team-summary.tsx`, `components/event-details/lackathon-detail.tsx`, `components/event-details/event-detail-fallback.tsx`, `components/team-create-form.tsx`, `components/player-search.tsx`, `app/dashboard/page.tsx`, `lib/event-page-data.ts`, `lib/teams.ts`, `tests/team-visibility.test.ts`. Implemented the compact shared team summary from existing team data and the eligibility helper; event detail pages show the current player's team summary, team creation explains the 2–4 rule and lists selected names, registrations show team name, and team cards use the shared summary. Verified `npx tsx --test tests/team-visibility.test.ts` (4 pass), `npm test` (81 pass, 0 fail), `npm run lint` (No issues found), `npm run build` (compiled successfully; pre-existing middleware deprecation warning only), and `openspec validate fix-team-event-registration --strict` (valid). Reviewed all callers.

## 8. Team event roster labels

- [x] 8.1 Owner: OpenCode agent. Dependencies: 1.1, 7.2. Affected files: `tests/team-roster.test.ts`, `tests/event-roster.test.ts`, `tests/event-details-roster.test.ts`. Wrote failing tests for team-name labels, per-team dedupe, individual-event player labels, team-specific roster heading, and the `eventRosterLabels` data contract; `npx tsx --test tests/team-roster.test.ts tests/event-roster.test.ts` produced 3 expected failures and `npx tsx --test tests/event-details-roster.test.ts` produced 1 expected failure before implementation.
- [x] 8.2 Owner: OpenCode agent. Dependencies: 8.1. Affected files: `lib/teams.ts`, `lib/event-page-data.ts`, `components/event-details/event-roster.tsx`, `components/event-details/lackathon-detail.tsx`, `components/event-details/event-detail-fallback.tsx`, `tests/team-roster.test.ts`, `tests/event-roster.test.ts`, `tests/event-details-roster.test.ts`, `tests/event-details-shells.test.ts`. Implemented team-aware roster labels from existing `TeamMember` and `TeamInvitation` data: team events show one team name per team under `Registered teams`, individual events keep player names. Verified targeted roster/shell tests (9 pass), `npm test` (84 pass, 0 fail), `npm run lint` (No issues found), `npm run build` (compiled successfully), `openspec validate fix-team-event-registration --strict` (valid), `git diff --check` (clean), and live port 3005 HTML showed `Registered teams` with `Test`. Reviewed all `EventRoster` and `registeredPlayers` callers.

## Workflow follow-up

- Request code review before integration.
- Merge the validated feature branch into `dev` only after review, following `CONTRIBUTING.md`.
- Archive the change after the validated branch is merged and documentation is consistent.
