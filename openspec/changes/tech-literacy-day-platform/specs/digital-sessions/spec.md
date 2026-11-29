# digital-sessions

## Purpose
Shared Digital Session lifecycle, passes, waiting room and admin controls.

## ADDED Requirements

### Requirement: Session creation
Creating a session SHALL NOT start the competition. Each session SHALL have a unique pass code, duration, participant list and status.

#### Scenario: Create session
- **WHEN** an admin creates a session
- **THEN** status is waiting/created and no timer runs.

### Requirement: Session entry
Eligible players SHALL enter a session using the pass code and join the waiting room; entering counts as check-in.

#### Scenario: Invalid pass
- **WHEN** a player enters an invalid pass
- **THEN** entry is rejected.

### Requirement: Session lifecycle
The system SHALL support states Created, Waiting, Live, Paused and Ended with valid transitions and server-authoritative timing.

#### Scenario: Pause
- **WHEN** an admin pauses a live session
- **THEN** the timer freezes and submissions are suspended.

### Requirement: Admin controls
The system SHALL support start, pause, resume, extend time, stop (with confirmation), announcements and monitoring.

#### Scenario: Stop confirmation
- **WHEN** an admin stops a session
- **THEN** a confirmation summary is shown before termination.

### Requirement: Multiple sessions
The system SHALL allow an event to have multiple sessions, each with independent timing and results, but only one live session per event.

#### Scenario: Second live session
- **WHEN** an admin starts a second session while one is live
- **THEN** the request is rejected.