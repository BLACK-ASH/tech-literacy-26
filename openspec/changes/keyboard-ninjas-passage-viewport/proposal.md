# Proposal

## Why

Keyboard Ninjas passages are 509-611 characters and render at a large, wrapped font. The full passage grows the arena panel taller than the screen, so the current-character caret keeps moving below the viewport and the player cannot see what to type next.

## What Changes

- Render the active passage inside a vertically bounded viewport that clips overflow instead of expanding the page.
- Auto-scroll that viewport so the current character stays visible as typing advances, revealing later text as earlier text is completed.
- Keep the complete passage text in the document so assistive technology and exact-match completion are unaffected.

## Capabilities

### New Capabilities

- `typing-viewport`: Keyboard Ninjas keeps the active passage inside a fixed-height, caret-following viewport.

### Modified Capabilities

None.

## Impact

- Code: `components/typing-client.tsx`, new `lib/typing-viewport.ts`, new `tests/typing-viewport.test.ts`.
- Data, APIs, schema, seeding, scoring, rounds, drafts, and submission endpoints are unchanged.
- Dependencies: none.
