# anti-cheat-recovery

## Purpose
Anti-cheating monitoring, autosave and reconnection.

## ADDED Requirements

### Requirement: Incident escalation
The system SHALL escalate browser visibility/focus/fullscreen incidents: first warning, second final warning, third auto-submit and termination.

#### Scenario: Third incident
- **WHEN** a third interruption occurs
- **THEN** current work is auto-submitted and participation ends.

### Requirement: Grace period
The system SHALL apply a 15-second grace period when a player leaves the active arena view.

#### Scenario: Return within grace
- **WHEN** the player returns within 15 seconds
- **THEN** a warning is shown and participation continues.

### Requirement: Voluntary exit
Players SHALL type EXIT to confirm voluntary exit; current work SHALL be saved and submitted.

#### Scenario: Voluntary exit
- **WHEN** a player types EXIT
- **THEN** work is submitted and participation ends.

### Requirement: Autosave and reconnection
The system SHALL autosave progress and restore it after reconnection without resetting the timer.

#### Scenario: Refresh
- **WHEN** a player refreshes the browser
- **THEN** progress and timer are restored.