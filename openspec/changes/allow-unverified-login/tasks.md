# Tasks

## 1. Remove email verification

- [ ] 1.1 Owner `opencode/big-pickle`; depends on none; affected files `tests/auth-unverified-login.test.ts`, `lib/auth.ts`; write a failing test asserting auth config does not require email verification and does not configure verification email sending; update auth config accordingly; verify `npx tsx --test tests/auth-unverified-login.test.ts` passes.
- [ ] 1.2 Owner `opencode/big-pickle`; depends on 1.1; affected files `docs/runbook.md`, `openspec/changes/allow-unverified-login/proposal.md`, `openspec/changes/allow-unverified-login/specs/authentication-accounts/spec.md`; remove verified-login/verification-email claims; verify docs/spec reflect no-email-verification behavior.
- [ ] 1.3 Owner `opencode/big-pickle`; depends on 1.2; affected files none; run `npm test && npm run lint && npm run build && npm run test:e2e && openspec validate allow-unverified-login`; verify all commands pass and record results.
