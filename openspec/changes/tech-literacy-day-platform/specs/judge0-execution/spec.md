# judge0-execution

## Purpose
Self-hosted Judge0 integration and sandbox security.

## ADDED Requirements

### Requirement: Isolated execution
Judge0 SHALL run in an isolated Docker container with network disabled and resource limits.

#### Scenario: Network disabled
- **WHEN** submitted code attempts network access
- **THEN** execution fails or is blocked.

### Requirement: Hidden tests
Hidden test cases SHALL never be exposed to players; only aggregate pass/fail counts are returned.

#### Scenario: Hidden test result
- **WHEN** a submission is evaluated
- **THEN** the player sees passed/failed counts, not inputs or expected outputs.

### Requirement: Concurrency limits
The application SHALL limit concurrent Judge0 executions and handle busy states gracefully.

#### Scenario: Busy
- **WHEN** execution capacity is reached
- **THEN** the request waits briefly or returns a retry message.