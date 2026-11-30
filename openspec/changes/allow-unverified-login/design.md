# Design

## Context

`lib/auth.ts` configures Better Auth with `emailAndPassword.requireEmailVerification: true`. Better Auth enforces this during email/password sign-in and returns `EMAIL_NOT_VERIFIED` before a session is created. No other code checks `emailVerified` for arena entry, so the only observed gate is login.

## Goals / Non-Goals

**Goals:**
- Let any registered account with valid credentials sign in.
- Keep the change to one authentication configuration point plus tests and docs.
- Prove the behavior with an automated test using a real unverified account.

**Non-Goals:**
- No schema changes or migration.
- No changes to registration, roles, admin-created accounts, session/pass-code flow, or arena logic.
- No removal of the `emailVerified` field or verification email logging.

## Decisions

1. **Disable the verification sign-in gate in Better Auth.** Set `requireEmailVerification: false` in `lib/auth.ts`. Alternative: keep the flag and auto-verify every user at signup, which would falsify account state and still leave the gate in place.
2. **Test the observable login behavior, not just the config value.** Create a real unverified user and call the sign-in endpoint, asserting a session/token is returned. Alternative: assert only the config literal; weaker because it would miss library-level enforcement changes.
3. **Update the older authentication spec delta.** Modify the `authentication-accounts` requirement so documentation matches the new behavior and future changes do not restore the gate.

## Risks / Trade-offs

- Verified and unverified accounts are now equally able to sign in; verification becomes informational rather than an access control. Accepted because the user explicitly chose this behavior for local arena testing.
- Existing production expectations of verified-only login change. Mitigation: record it as **BREAKING** in the proposal and update documentation.
- Test database state must not collide with seeded users. Mitigation: create a uniquely emailed test account and clean it up in the test.

## Migration Plan

No data migration. Deploy the config change, run the test suite, and restart the app so the new auth configuration is active. Rollback is reverting the single config value.

## Open Questions

None.
