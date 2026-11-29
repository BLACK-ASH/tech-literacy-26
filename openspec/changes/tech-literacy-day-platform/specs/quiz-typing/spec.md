# quiz-typing

## Purpose
Tech Quiz Arena and Keyboard Ninjas arenas.

## ADDED Requirements

### Requirement: Tech Quiz all questions
All quiz questions SHALL be displayed together with one overall timer; answers autosave and can be changed until final submission.

#### Scenario: Change answer
- **WHEN** a participant changes an answer before submit
- **THEN** the latest selection is saved.

### Requirement: Tech Quiz final submission
The system SHALL accept one final answer-sheet submission and auto-evaluate it; on session end, saved answers SHALL be auto-finalized.

#### Scenario: Timeout
- **WHEN** the session ends before manual submit
- **THEN** saved answers are auto-submitted and unanswered questions score zero.

### Requirement: Keyboard Ninjas passages
All participants SHALL receive the same passages in the same order; the system SHALL track WPM, accuracy, errors and progress.

#### Scenario: Typing progress
- **WHEN** a participant types
- **THEN** speed and accuracy update.