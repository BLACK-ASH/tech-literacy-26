# code-competitions

## Purpose
Code Rush and Bug Hunt digital arenas.

## ADDED Requirements

### Requirement: Monaco editor and languages
The system SHALL provide Monaco Editor with admin-configured supported languages per event.

#### Scenario: Language selection
- **WHEN** a participant selects a supported language
- **THEN** the editor mode updates accordingly.

### Requirement: Run and Submit
Run SHALL execute against visible sample tests without affecting score. Submit SHALL execute against hidden tests and apply scoring and penalties.

#### Scenario: Run
- **WHEN** a participant runs code
- **THEN** sample results are shown and score is unchanged.

### Requirement: Unlimited attempts
The system SHALL allow unlimited submission attempts; each failed submission applies the configured penalty.

#### Scenario: Failed submit
- **WHEN** a submission fails hidden tests
- **THEN** the penalty is applied and the attempt is recorded.

### Requirement: Bug Hunt challenges
Each Bug Hunt challenge SHALL be an independent buggy program with expected behavior and sample/hidden tests.

#### Scenario: Debug challenge
- **WHEN** a participant fixes and submits
- **THEN** hidden tests evaluate the fix.