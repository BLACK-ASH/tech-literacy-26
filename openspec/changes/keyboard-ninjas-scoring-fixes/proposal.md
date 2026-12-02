# Proposal

## Why

Three Keyboard Ninjas edge cases distort results or misstate progress after the length-based advance change:

- A restored draft that is already at or past the passage length submits on the first keypress with `timeMs = 0`. The 60-second WPM floor then turns that stale draft into an inflated score.
- Admin progress counts only typing attempts with `passageCompleted: true`, so passages finished with a typo no longer count even though the player advanced.
- The public Keyboard Ninjas rules promise higher accuracy as a tie-breaker, but the ranking code breaks ties by completion time.

## What Changes

- Discard a restored typing draft when it already meets or exceeds the passage length; keep shorter drafts so real partial work still resumes.
- Count distinct passages with a submitted typing attempt for admin progress, regardless of `passageCompleted`.
- Align the public tie-break copy with the ranking code: earlier completion time, then failed attempts.

## Capabilities

### New Capabilities

- `typing-scoring`: Keyboard Ninjas restores only incomplete drafts, reports progress from submitted passages, and states the actual ranking tie-break.

### Modified Capabilities

None.

## Impact

- Code: `components/typing-client.tsx`, `lib/admin-session-monitor.ts`, `lib/event-details-content.ts`, `tests/typing-rounds.test.ts`, `tests/admin-session-monitor.test.ts`.
- Data, APIs, schema, scoring formulas, drafts, and round content are unchanged.
- Dependencies: none.
