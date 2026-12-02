# Design

## Context

`components/typing-client.tsx` renders the whole active passage as one wrapped `<p>`. Passages are 509-611 characters and the font reaches `text-4xl` on desktop, so the panel becomes several screens tall. The current-character `<span>` moves down as the player types, but nothing follows it, so it scrolls out of view. The passage must remain accessible, and the existing rounds, drafts, metrics, and submit endpoint must not change. The client also only submits when the typed text exactly equals the passage; a typo or an extra key at the end leaves the player stuck on the round with no control to continue.

## Goals / Non-Goals

**Goals:**

- Keep the active passage inside a viewport that never grows the page without bound.
- Keep the current character visible at a stable position while typing.
- Reveal later text automatically as earlier text is completed.
- Preserve the full passage text for assistive technology and exact-match scoring.
- Advance automatically when the player reaches the end of the passage, including imperfect typing.

**Non-Goals:**

- Changing passage content, round selection, scoring formulas, drafts, timers, or the submission endpoint.
- Adding pagination controls, a new dependency, or a new API.
- Changing the surrounding arena pages or the event design system.

## Decisions

### Use a scroll-follow viewport, not sliced rendering

Wrap the passage in a `relative` element with a `45vh` max height and `overflow-hidden`. Attach a ref to the current-character span and, after each render of `typed`/`index`, measure the caret's position relative to the viewport and set `scrollTop` so the caret sits near the top third. Clamping to `0` and the browser's own maximum keeps the first and last lines visible.

Alternative considered: render only a slice of the passage around the caret. Rejected because it must map typed indices onto a moving window, complicates exact-match display, and risks dropping text from assistive technology for no visual benefit over clipping.

Alternative considered: CSS-only clamping. Rejected because CSS cannot keep an off-screen caret visible; following the caret requires reading its position.

### Keep the whole passage in the DOM

The viewport clips visually but renders every character. This preserves the existing exact-match completion, per-character correct/incorrect states, and screen-reader access to the passage.

### Small pure helper for the scroll target

Extract `nextPassageScrollTop(caretTopInViewport, viewportHeight, currentScrollTop, anchor = 0.35)` into `lib/typing-viewport.ts` so the clamp/anchor arithmetic is unit-testable without a DOM. The client only measures and applies the result.

### Advance on typed length, not exact match

Treat the round as finished when `typed.length >= passage.length`; submit the typed text and advance. Errors still count toward `accuracy`, and `passageCompleted` remains `typedText === passage.text` so exact completion is still distinguishable in the data. This gives the player a guaranteed way forward and matches how the accuracy metric already anticipates imperfect input.

Alternative considered: keep exact-match submission and add a visible "Submit round" button. Rejected because the existing arena contract is keyboard-only and the tests deliberately forbid submit controls; it also adds a decision the player should not have to make.

Alternative considered: submit only when the caret reaches the final rendered character. Rejected because the rendered text is the same passage and the length check is simpler and testable without layout.

## Risks / Trade-offs

- [Initial render has no measured caret] → The effect is keyed on `typed`/`index`; a fresh round is already at scroll `0`, and a restored draft changes `typed`, which triggers the follow.
- [Fast typing could cause scroll jank] → Set `scrollTop` directly without smooth animation; the caret only moves when it crosses a line.
- [Very short viewports may show fewer lines] → The `45vh` bound plus the top-third anchor still keeps the active line visible; the panel remains page-scrollable to reach the arena.
- [Measuring uses layout] → Run the follow in an effect after paint; no server-side layout dependency.
- [Length-based advancement submits a typo the player meant to fix] → The player can backspace before reaching the end; after the end, the error is recorded in accuracy rather than trapping the round.
- [Extra keystrokes at the end could leak into the next round] → Submission resets `typed` and advances the index; input is a controlled value.

## Migration Plan

1. Add the pure viewport helper and its tests.
2. Wrap the passage and wire the follow effect.
3. Change completion to a length check and update its tests.
4. Run focused tests, the full suite, lint, typecheck, and build.

No schema or data migration. Rollback is reverting the component, helpers, and tests.

## Open Questions

None.
