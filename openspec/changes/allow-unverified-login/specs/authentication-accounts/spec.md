# authentication-accounts

## ADDED Requirements

### Requirement: Login access without email verification
The system SHALL retain email verification status on accounts but SHALL NOT require a verified email for login or normal session participation. Valid credentials SHALL create a secure session for verified and unverified registered accounts alike.

#### Scenario: Unverified account signs in
- **WHEN** an unverified registered player submits valid email and password credentials
- **THEN** a secure session is created and the player is signed in.

#### Scenario: Unverified account enters a session
- **WHEN** an unverified registered player joins a published arena session with a valid pass code
- **THEN** entry is allowed and the player can participate.
