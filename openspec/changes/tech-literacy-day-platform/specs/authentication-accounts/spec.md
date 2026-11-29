# authentication-accounts

## Purpose
Player authentication, accounts and roles.

## ADDED Requirements

### Requirement: Account registration
The system SHALL collect full name, player name, year, roll number, email and password in one registration form and enforce unique roll numbers.

#### Scenario: Duplicate roll number
- **WHEN** a student registers with an existing roll number
- **THEN** registration is rejected.

### Requirement: Email verification
The system SHALL require email verification before normal participation; walk-in accounts created by admins may be unverified but session-eligible.

#### Scenario: Unverified normal account
- **WHEN** an unverified non-walk-in player attempts to enter a session
- **THEN** entry is blocked.

### Requirement: Authentication
The system SHALL authenticate players using email and password via Better Auth and maintain secure sessions.

#### Scenario: Login
- **WHEN** valid credentials are submitted
- **THEN** a secure session is created.

### Requirement: Roles
The system SHALL support player and admin roles; admins have full control; passwords are never visible to admins.

#### Scenario: Admin access
- **WHEN** a non-admin accesses admin routes
- **THEN** access is denied.