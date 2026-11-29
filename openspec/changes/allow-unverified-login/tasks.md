# Tasks

## 1. Allow unverified login

- [ ] 1.1 Owner `opencode/big-pickle`; depends on none; affected files `tests/auth-unverified-login.test.ts`, `lib/auth.ts`; write a failing test that creates a unique unverified user with a real password hash, calls the email sign-in endpoint, and asserts a session/token is returned; set `requireEmailVerification: false`; verify `npm test -- tests/auth-unverified-login.test.ts` passes.
- [ ] 1.2 Owner `opencode/big-pickle`; depends on 1.1; affected files `docs/runbook.md`; remove or amend any statement that normal login requires verified email and note that verification status is informational; verify documentation contains no verified-only login claim.
- [ ] 1.3 Owner `opencode/big-pickle`; depends on 1.2; affected files none; run `npm test && npm run lint && npm run build && npm run test:e2e && openspec validate allow-unverified-login`; verify all commands pass and record the results.
