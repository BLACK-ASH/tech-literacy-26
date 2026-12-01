# Arena testability fixes — short design

Date: 2026-11-30
Status: approved by owner ("do it approve but leaving full screen should not end session")

## Intent and why

The owner is manually testing the arena. Four things block that: leaving fullscreen can become an incident and eventually end participation; the local test database has no arena content, so run/submit and typing have nothing to load; results are reviewed and published only from one list page; Keyboard Ninjas is a textarea with one passage rather than a three-round typing game.

## Approaches considered

1. **Lock fullscreen and block Escape.** Rejected: browsers do not reliably let a page prevent Escape or fullscreen exit, and forcing it could trap the user. This cannot meet the owner's rule that leaving fullscreen must not end the session.
2. **Warn and offer re-entry.** Chosen: fullscreen exit opens a clear notice with an "Enter fullscreen" button; participation continues. Re-entry is requested from a real click. If denied or unsupported, the notice explains that testing can continue without fullscreen.
3. **Rewrite the arena data layer.** Rejected: current failure is missing local content, not a broken API. The existing seeded JSON fixtures and `npm run db:seed` are sufficient.
4. **Populate the running manual-test DB with existing deterministic seed.** Chosen: current DB has zero content rows and no scored arena sessions, so replacement is safe. Add a short note in docs/spec; do not introduce a new seed mechanism.
5. **Keep inline results editing only.** Rejected: owner asked for a details page so results can be inspected before publishing.
6. **Add `/admin/results/[id]` with edit, publish, unpublish, and session recompute.** Chosen: reuses existing actions, adds one per-result publish/unpublish action, and leaves destructive result deletion out because results are audit records.

## Goals

- Fullscreen exit never creates an incident, warning, termination, or session end. It shows a re-entry prompt, and the player can continue if fullscreen is unavailable.
- The manual-test DB has deterministic content for `code-rush`, `bug-hunt`, `tech-quiz-arena`, and `keyboard-ninjas`, so run/submit, quiz, and typing endpoints have data.
- Admin Results links each result to a details page where score, status, and remarks can be reviewed and saved before publishing, and where one result can be published or unpublished.
- Keyboard Ninjas shows three rounds with live MonkeyType-style per-character feedback, timer, WPM, accuracy, and a final summary, using existing typing APIs.

## Non-goals / anti-goals

- No reliable Escape block, no automatic disqualification, and no forced session termination on fullscreen exit.
- No schema migration, new dependency, GSAP, auth/pass-code change, public event page change, or session lifecycle change.
- No destructive reseed after scored sessions; do not run `npm run db:seed` in the future without owner consent once results exist.
- No result deletion or bulk-publish redesign; publish remains explicit per result or per session.
- No new typing scoring model; WPM/accuracy stay server-computed from existing submissions.

## Constraints and decisions

- Fullscreen is best-effort and always user-initiated. `Leave Arena` remains the only explicit way to end participation.
- Existing blur/visibility incident handling remains, but fullscreen exit must be excluded from it so leaving fullscreen alone cannot end a session.
- Existing hidden test cases and quiz correct options remain server-side.
- Typing uses only the first three passages returned by `/api/arena/<id>/typing`; if fewer exist, show what is available without inventing content.
- Results detail reuses `updateResultAction` for score/status/remarks and adds `setResultPublishAction` for explicit one-result publish/unpublish.
- Work order: fullscreen → seed data → results detail → typing client → integration verification.

## Files likely touched

- `components/session-guard.tsx`, focused tests
- `prisma/seed.ts` or seed documentation only if needed, focused seed tests
- `app/admin/results/page.tsx`, `app/admin/results/[id]/page.tsx`, `app/admin/actions.ts`, results tests
- `components/typing-client.tsx`, `lib/typing.ts` if a pure metric helper is needed, typing tests
- One OpenSpec change under `openspec/changes/arena-testability-fixes/`
