# typing-scoring Specification

## Purpose

Keep Keyboard Ninjas scoring and progress truthful after length-based round advance: never resume an already-finished draft, count every submitted passage, and describe the real tie-break.

## Requirements

### Requirement: Restored drafts never submit stale work

The typing client SHALL restore a saved draft only when it is shorter than the active passage. A draft at or past the passage length SHALL be discarded so the player starts the passage empty.

#### Scenario: Partial draft resumes

- **WHEN** the saved draft for the active passage is shorter than the passage
- **THEN** the client restores the draft text

#### Scenario: Completed draft is discarded

- **WHEN** the saved draft length is greater than or equal to the passage length
- **THEN** the client does not restore it and the input starts empty

### Requirement: Progress counts submitted passages

Keyboard Ninjas admin progress SHALL count distinct passages that have a typing attempt. `passageCompleted` SHALL NOT be required, because a round can be submitted with typos and still advance.

#### Scenario: Typo-completed passage counts

- **WHEN** a participant submits a passage with errors and `passageCompleted` is false
- **THEN** that passage counts once toward completed progress

#### Scenario: Repeated attempts count once

- **WHEN** a participant has more than one attempt for the same passage
- **THEN** progress counts that passage once

### Requirement: Public tie-break matches ranking

The Keyboard Ninjas rules copy SHALL state the tie-break that the ranking code applies: earlier completion time, then fewer failed attempts.

#### Scenario: Tie-break copy is accurate

- **WHEN** the Keyboard Ninjas event details describe ranking
- **THEN** they name earlier completion time as the tie-break, not higher accuracy
