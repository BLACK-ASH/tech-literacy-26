# Proposal

## Why

Manual arena testing is blocked by four observed problems: leaving fullscreen can become an incident and eventually end participation; the local test database has no arena content, so run/submit and typing have nothing to load; results can only be edited and published from one list page; and Keyboard Ninjas is a plain textarea with one passage instead of a three-round typing game.

This change makes fullscreen exit non-punitive, populates the running manual-test database with the existing deterministic arena seed, adds a result details page for review before publishing, and rebuilds the typing client as a bounded three-round experience.

## What Changes

- Fullscreen exit no longer reports an incident, warns, terminates participation, or ends a session. It opens a notice with a user-initiated **Enter fullscreen** button; continuing without fullscreen remains allowed.
- The running manual-test database is populated from the existing `npm run db:seed` fixtures for `code-rush`, `bug-hunt`, `tech-quiz-arena`, and `keyboard-ninjas`. No new seed mechanism or schema change is introduced.
- Admin Results links each final result to `/admin/results/[id]`, where score, status, and remarks can be reviewed and saved before publishing, and where one result can be published or unpublished explicitly.
- Keyboard Ninjas uses the first three passages from the existing typing API and shows live per-character feedback, timer, WPM, accuracy, round progress, and a final summary.
- Hidden test cases and quiz correct options remain server-side; session lifecycle, auth, pass codes, public event pages, and registration are unchanged.

## Capabilities

### New Capabilities

- `fullscreen-session-safety`: Fullscreen exit never penalizes or ends participation; re-entry is optional and user-initiated.
- `result-review-publication`: Administrators can inspect, edit, and explicitly publish or unpublish an individual result before public release.
- `typing-rounds`: Keyboard Ninjas presents a bounded three-round typing experience with live feedback and existing server-computed metrics.

### Modified Capabilities

None. There are no published capability specs in this repository; the earlier `arena-experience` delta remains in its own in-flight change.

## Impact

- Code: `components/session-guard.tsx`, `app/admin/results/page.tsx`, new `app/admin/results/[id]/page.tsx`, `app/admin/actions.ts`, `components/typing-client.tsx`, and focused tests.
- Data: running manual-test database content rows for the four arena events; no schema migration. Existing results, submissions, participants, sessions, users, and registrations are preserved.
- APIs: reuses `/api/arena/<id>/typing`, `/api/arena/<id>/typing/submit`, and existing admin result actions; adds one server action for per-result publish/unpublish.
- Dependencies: none. No GSAP, new package, auth change, pass-code change, public event page change, or session lifecycle change.
