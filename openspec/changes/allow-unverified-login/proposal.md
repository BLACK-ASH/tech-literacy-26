# Proposal

## Why

Email verification blocks login and sends verification emails, which the product does not want. Registered players should be able to sign in with valid credentials without any email verification step.

## What Changes

- Allow email/password sign-in for registered accounts with valid credentials regardless of `emailVerified`.
- Remove email verification configuration and verification email sending from auth.
- Add a regression test that proves an unverified account can sign in and that verification email sending is not configured.

**BREAKING**: Email verification and verification email sending are removed.

## Capabilities

### New Capabilities

- `authentication-accounts`: Login access without email verification.

### Modified Capabilities

None. The existing `tech-literacy-day-platform` change spec is historical; no main capability spec exists yet.

## Impact

- `lib/auth.ts`: disable verification gate and remove `emailVerification` config.
- Tests: add auth regression coverage.
- Documentation: remove verified-login claims.
- No schema migration required; existing `emailVerified`/`Verification` records may remain unused.
