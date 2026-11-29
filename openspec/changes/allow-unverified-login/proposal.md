# Proposal

## Why

Unverified accounts can register but cannot sign in because Better Auth is configured with `requireEmailVerification: true`. This blocks local arena testing and makes verification a login gate that the user does not want.

## What Changes

- Allow email/password sign-in for registered accounts with valid credentials regardless of `emailVerified`.
- Keep verification status on the user record, but stop using it to block normal login or arena participation.
- Add a regression test that proves an unverified account can sign in.

**BREAKING**: The previous login restriction for unverified accounts is removed.

## Capabilities

### New Capabilities

- `authentication-accounts`: Login access and verification behavior for registered accounts.

### Modified Capabilities

None. The existing `tech-literacy-day-platform` change spec is historical; no main capability spec exists yet.

## Impact

- `lib/auth.ts`: `emailAndPassword.requireEmailVerification` changes from `true` to `false`.
- Tests: add an auth login test for an unverified account.
- Documentation: update runbook/auth notes that describe the verification gate.
- No schema, API, role, registration, or arena logic changes.
