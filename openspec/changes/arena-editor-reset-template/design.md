# Design

## Context

`components/arena-client.tsx` is the shared Code Rush / Bug Hunt client. `initialCode(challenge, language)` already returns `starterCode?.[language] ?? faultyCode?.[language] ?? ""`, and the editor restores a saved draft when one exists. The editor has no control to go back to the template once the player edits it.

## Goals / Non-Goals

**Goals:**

- Restore the selected challenge's template for the current language.
- Avoid silently discarding the player's current code.
- Remove stale Run/Submit feedback after a reset.
- Keep the change in the shared client so both events get it.

**Non-Goals:**

- Changing challenge content, templates, judging, scoring, or drafts.
- Adding per-event reset behavior or a second editor.
- Resetting the selected challenge or language.

## Decisions

### Put reset in the shared action row

Add a `Reset` button beside Run and Submit. The shared component already owns the challenge, language, code, output, and result state, so one control covers Code Rush and Bug Hunt with no prop changes.

Alternative considered: a separate reset button per event page. Rejected because both events render the same `ArenaClient`; duplicating it would drift.

### Restore the current language's template, with an in-app dialog

Use the existing `initialCode(challenge, language)` helper, so Code Rush gets `starterCode` and Bug Hunt gets `faultyCode` for whichever language is selected. Ask for confirmation in a native `<dialog>` opened with `showModal()` before replacing the code because the reset overwrites the saved draft through the existing autosave. The native element gives modal focus handling, Escape-to-dismiss, and a backdrop without adding a dependency.

Alternatives considered: `window.confirm` was rejected because the browser-native prompt blocks and interferes with the arena UI. Reset to an empty editor was rejected because the feature exists to recover the template, and the template is the intended starting point.

### Clear output and result

Clear both pieces of execution feedback so a stale "Passed 3/3" or previous output is not shown against the restored template. The challenge, language, and completed set stay unchanged.

## Risks / Trade-offs

- The confirmation adds one click, but it prevents accidental loss of a working solution.
- If a language has no template, the editor becomes empty; that matches the existing `initialCode` fallback.
- The existing 600 ms draft debounce persists the reset; navigating away sooner is covered by the registered draft flush.

## Migration Plan

No data migration. Existing drafts are still restored; reset simply writes the template into the editor and the normal draft save stores it.

## Open Questions

None.
