# Design

## Context

Keyboard Ninjas now advances when `typed.length >= passage.length`. Two existing behaviors were written for the previous exact-match flow:

- The draft restore effect sets any saved `typedText`, including a completed 597-character draft. One keypress then submits that stale text with `timeMs = 0`, and `computeTypingMetrics` floors the time window at 60 seconds, inflating WPM.
- Admin progress counts `typingAttempts.filter(t => t.passageCompleted)`, so a passage submitted with a typo is not counted even though the participant advanced.
- The event rules say higher accuracy breaks ties, but `rankResults` uses total score, then completion time, then failed attempts.

## Goals / Non-Goals

**Goals:**

- Prevent a restored finished draft from producing a zero-time score.
- Report admin progress from passages actually submitted.
- Make the public tie-break description match the code.

**Non-Goals:**

- Changing WPM, accuracy, effective-score, or time-floor formulas.
- Changing ranking semantics for any event.
- Changing the draft API or stored draft shape.

## Decisions

### Discard over-length drafts on restore

In the draft restore effect, compare the saved text against `rounds[index].text.length` and call `setTyped` only when the draft is shorter. A finished draft has no work left to resume and would submit immediately; dropping it lets the player type the passage normally. Shorter drafts are untouched, so real partial progress still resumes.

Alternative considered: submit the restored draft automatically with a stored elapsed time. Rejected because drafts do not record a trustworthy start time, so any score would still be fabricated.

### Count distinct submitted passages

Use `new Set(typingAttempts.map(t => t.passageId)).size` for `completedPassages`. An attempt row is only created after a round submits, so this counts every advanced round and still de-duplicates retries. `passageCompleted` remains on the row for exact-completion reporting.

### Fix the copy, not the ranking

Change the Keyboard Ninjas rules sentence to say earlier completion time is the tie-break. `rankResults` is shared by every event and is configured by `timeTieBreak`; changing it to use accuracy would alter all event rankings and require carrying accuracy through `ScoreRow`. Effective WPM already multiplies by accuracy, so the copy is the only piece that is wrong.

## Risks / Trade-offs

- Discarding a finished draft loses its text, but that text is already complete and would otherwise submit with a zero-time score. Shorter drafts are preserved.
- The copy change is user-visible; it now matches actual ranking instead of promising an unimplemented rule.

## Migration Plan

No data migration. Existing draft rows are read as before; only over-length drafts are ignored on restore and are overwritten by the normal draft save once the player types.

## Open Questions

None.
