# Proposal

## Why

Manual testing surfaced UX gaps in the arena rollout: players cannot see the session timer while playing, the final submit control is easy to miss, Code Rush/Bug Hunt loses the Monaco caret position, typing and quiz layouts fight the player, the waiting area/dashboard join list needs manual refresh, and results are presented as cards instead of navigable tables with per-result detail.

## What Changes

- Add a shared live session timer and a visible final submit control to every arena.
- Show all session participants, including finished and terminated players, with their scores in the admin control room.
- Fix the Monaco caret reset caused by the draft-restore effect re-running on every render.
- Rebuild Keyboard Ninjas as a centered, large-text, keyboard-only typing surface with automatic round submission.
- Rebuild Tech Quiz Arena as one large question at a time with a sidebar for jumping between question numbers.
- Poll the waiting lobby and dashboard join list automatically.
- Turn player results into a table with links to a protected result detail page; enrich the admin result detail page with a score-breakdown table.

## Capabilities

- `arena-session-status`
- `arena-player-experience`
- `session-control-room`
- `result-details`

## Impact

- Reuses the existing Next.js App Router, Prisma, Zod, React, and node:test stack.
- No schema migration and no new dependency.
- Builds on the still-unstaged `arena-rounds-and-exports` work.
- Admin results are already table-based; this change completes the player-facing equivalent and the detail breakdown.

## Non-Goals

- No browser automation by the implementing agent; the owner performs manual smoke testing.
- No change to scoring rules, round selection, pass codes, or participant finish semantics.
- No new event types or stack decision.
