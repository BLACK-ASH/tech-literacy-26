# Design

## Context

`components/typing-client.tsx` renders the whole active passage as one wrapped `<p>`. Passages are 509-611 characters and the font reaches `text-4xl` on desktop, so the panel becomes several screens tall. The current-character `<span>` moves down as the player types, but nothing follows it, so it scrolls out of view. The passage must remain exact-match and accessible, and the existing rounds, drafts, metrics, and submit flow must not change.

## Goals / Non-Goals

**Goals:**

- Keep the active passage inside a viewport that never grows the page without bound.
- Keep the current character visible at a stable position while typing.
- Reveal later text automatically as earlier text is completed.
- Preserve the full passage text for assistive technology and exact-match completion.

**Non-Goals:**

- Changing passage content, round selection, scoring, drafts, timers, or submission.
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

## Risks / Trade-offs

- [Initial render has no measured caret] → The effect is keyed on `typed`/`index`; a fresh round is already at scroll `0`, and a restored draft changes `typed`, which triggers the follow.
- [Fast typing could cause scroll jank] → Set `scrollTop` directly without smooth animation; the caret only moves when it crosses a line.
- [Very short viewports may show fewer lines] → The `45vh` bound plus the top-third anchor still keeps the active line visible; the panel remains page-scrollable to reach the arena.
- [Measuring uses layout] → Run the follow in an effect after paint; no server-side layout dependency.

## Migration Plan

1. Add the pure helper and its tests.
2. Wrap the passage and wire the follow effect.
3. Run focused tests, the full suite, lint, typecheck, and build.

No schema or data migration. Rollback is reverting the component and helper.

## Open Questions

None.
