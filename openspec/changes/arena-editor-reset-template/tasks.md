# Tasks

## 1. Add the reset control

- [x] 1.1 Implement reset-to-template and cover it. Owner: `arena-editor-reset-implementer` (OpenCode). Dependencies: none; blocking decisions: none — the shared action-row reset is fixed by the design. Affected files: `components/arena-client.tsx`, `tests/arena-editor-reset.test.ts`. Verification: `npx tsx --test tests/arena-editor-reset.test.ts` passes, asserting the client has a Reset button that confirms, restores `initialCode(challenge, language)`, and clears output/result. Testing/review requirements: write the failing source assertion first, record RED/GREEN, and confirm the selected language and challenge are not changed.
  - Evidence (2026-12-02): RED first — `npx tsx --test tests/arena-editor-reset.test.ts` failed because `function resetCode()` did not exist. After adding the confirmed `resetCode` handler and Reset button, the focused test → 1 pass, 0 fail; `npx eslint components/arena-client.tsx tests/arena-editor-reset.test.ts` → "No issues found". The handler keeps `selectedId` and `language` unchanged.

## 2. Verify and integrate

- [x] 2.1 Verify the reset change end to end. Owner: `arena-editor-reset-verifier` (OpenCode). Dependencies: 1.1. Affected files/modules: none. Verification: `npx tsx --test tests/arena-editor-reset.test.ts`, `npm test`, `npx tsc --noEmit`, `npm run build`, focused ESLint on the touched files, and `openspec validate arena-editor-reset-template --strict`; record exact outputs. Testing/review requirements: self-review the confirmation and draft interaction, commit on `feat/arena-editor-reset-template`, and push to `dev` on explicit user instruction.
  - Evidence (2026-12-02): focused test → 1 pass, 0 fail; `npm test` → 312 pass, 0 fail; `npm run build` → exit 0 (29 routes); `npx tsc --noEmit` → "TypeScript: No errors found"; focused ESLint → "No issues found"; `openspec validate arena-editor-reset-template --strict` → valid. Self-review: reset uses the current language's `initialCode`, confirms before replacing, clears stale output/result, and leaves the challenge/language selection alone; the existing draft debounce persists the template.
