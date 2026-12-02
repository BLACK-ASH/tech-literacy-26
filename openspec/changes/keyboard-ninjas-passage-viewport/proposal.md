# Proposal

## Why

Keyboard Ninjas passages are 509-611 characters and render at a large, wrapped font. The full passage grows the arena panel taller than the screen, so the current-character caret keeps moving below the viewport and the player cannot see what to type next. Separately, the client only advances when the typed text exactly equals the passage, so a single typo or an extra keystroke at the end traps the player on the same round with no way to continue. Even after the final round is submitted, the arena stays open until the player notices and clicks the separate Final Submit control.

## What Changes

- Render the active passage inside a vertically bounded viewport that clips overflow instead of expanding the page.
- Auto-scroll that viewport so the current character stays visible as typing advances, revealing later text as earlier text is completed.
- Keep the complete passage text in the document so assistive technology and exact-match scoring are unaffected.
- Advance to the next round as soon as the player has typed the full passage length, recording errors in the round metrics instead of blocking progress.
- Finalize the arena automatically when the last typing round is submitted, instead of waiting for a separate Final Submit click.

## Capabilities

### New Capabilities

- `typing-viewport`: Keyboard Ninjas keeps the active passage inside a fixed-height, caret-following viewport.
- `typing-round-flow`: Keyboard Ninjas advances rounds when the passage has been fully typed, even when typing errors are present, and finalizes the arena after the last round.

### Modified Capabilities

None.

## Impact

- Code: `components/typing-client.tsx`, `components/finish-arena.tsx`, new `lib/typing-viewport.ts`, new `tests/typing-viewport.test.ts`, `lib/typing-complete.ts`, `tests/arena-ux-fixes.test.ts`.
- Data, APIs, schema, seeding, scoring formulas, drafts, and round content are unchanged; only the client's completion and finish trigger changes.
- Dependencies: none.
