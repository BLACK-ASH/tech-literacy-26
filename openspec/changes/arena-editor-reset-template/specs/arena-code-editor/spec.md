# Spec Delta

## Purpose

Let Code Rush and Bug Hunt players restore the challenge template after editing or deleting it.

## ADDED Requirements

### Requirement: Editor restores the challenge template

The code arena SHALL provide a reset control that restores the selected challenge's template for the current language.

#### Scenario: Code Rush starter code

- **WHEN** a Code Rush player activates reset and confirms
- **THEN** the editor shows the challenge's starter code for the selected language

#### Scenario: Bug Hunt faulty code

- **WHEN** a Bug Hunt player activates reset and confirms
- **THEN** the editor shows the challenge's faulty code for the selected language

#### Scenario: Reset is cancelled

- **WHEN** the player dismisses the reset confirmation
- **THEN** the editor keeps the current code

### Requirement: Reset confirmation uses an in-app dialog

The code arena SHALL ask for reset confirmation in an in-app modal dialog and SHALL NOT use a browser-native confirm prompt.

#### Scenario: Reset opens the dialog

- **WHEN** the player activates the reset control
- **THEN** an in-app modal dialog asks for confirmation and the editor is unchanged

#### Scenario: Player confirms in the dialog

- **WHEN** the player confirms in the dialog
- **THEN** the dialog closes and the template is restored

#### Scenario: Player dismisses the dialog

- **WHEN** the player cancels or presses Escape
- **THEN** the dialog closes and the editor keeps the current code

### Requirement: Reset clears stale execution feedback

The code arena SHALL clear run output and submit results when the editor is reset.

#### Scenario: Previous feedback is removed

- **WHEN** the player resets the editor
- **THEN** the output and result panels no longer show feedback from the previous code

### Requirement: Reset keeps the current challenge and language

The code arena SHALL reset only the code and keep the selected challenge and language unchanged.

#### Scenario: Reset a non-default language

- **WHEN** the player resets while a non-default language is selected
- **THEN** the editor shows that language's template and the language selector stays on that language
