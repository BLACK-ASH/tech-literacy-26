# Proposal

## Why

Code Rush and Bug Hunt share one Monaco editor, and the editor starts from the challenge template (`starterCode` for Code Rush, `faultyCode` for Bug Hunt). If a player deletes or damages that template, there is no way to get it back without switching challenges or reloading, and the saved draft can keep the damaged version.

## What Changes

- Add a reset control to the shared arena code editor used by Code Rush and Bug Hunt.
- Resetting restores the selected challenge's template for the current language after a confirmation.
- Cancelling the confirmation leaves the current code untouched.
- Resetting clears stale Run and Submit feedback so old results are not shown against the restored template.
- The existing draft autosave stores the restored template.

## Capabilities

### New Capabilities

- `arena-code-editor`: resetting the shared code editor back to the selected challenge's template.

### Modified Capabilities

None.

## Impact

- Code: `components/arena-client.tsx`, new `tests/arena-editor-reset.test.ts`.
- Data, APIs, schema, drafts, judging, and scoring are unchanged.
- Dependencies: none.
