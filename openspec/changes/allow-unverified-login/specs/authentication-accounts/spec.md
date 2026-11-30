# authentication-accounts

## ADDED Requirements

### Requirement: Login access without email verification
The system SHALL NOT require email verification for login and SHALL NOT send verification emails. Valid credentials SHALL create a secure session for registered accounts regardless of `emailVerified`.

#### Scenario: Unverified account signs in
- **WHEN** a registered player with `emailVerified=false` submits valid email and password credentials
- **THEN** a secure session is created and the player is signed in.

#### Scenario: No verification email is sent
- **WHEN** an account registers or signs in
- **THEN** the system does not send or log a verification email link.
