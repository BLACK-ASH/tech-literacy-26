# Spec Delta

## Purpose

Defines caret stability, typing, and quiz interaction fixes.

## ADDED Requirements

### Requirement: Monaco caret stays where the player types

The Code Rush and Bug Hunt editor SHALL NOT overwrite the player's code or reset the caret after a draft restore request resolves.

#### Scenario: Player types while a draft request is in flight

- **WHEN** a draft restore response arrives after the player has edited the editor
- **THEN** the response is ignored and the caret position is preserved

#### Scenario: Player changes challenge or language

- **WHEN** the selected challenge changes
- **THEN** its saved draft or starter/faulty code is restored once for that selection

### Requirement: Keyboard Ninjas is keyboard-only and auto-submits

The typing arena SHALL present the passage centered and large, SHALL hide the visible text box, SHALL disable mouse interaction with the typing surface, and SHALL submit each round automatically when the typed text exactly matches the passage.

#### Scenario: Passage is displayed

- **WHEN** a typing round is active
- **THEN** the passage is centered, uses a large desktop font, wraps inside the panel, and shows no horizontal scroll bar

#### Scenario: Player types the full passage

- **WHEN** typed text exactly equals the passage text
- **THEN** the round is submitted without a button click

#### Scenario: Mouse or paste is used

- **WHEN** the player clicks the typing surface or attempts to paste
- **THEN** the click is ignored for typing and the paste is rejected

### Requirement: Tech Quiz shows one question at a time with a sidebar

The quiz arena SHALL show one question at a time in a large centered area and SHALL provide a sidebar of question numbers grouped by round for direct switching.

#### Scenario: Player answers a question

- **WHEN** the player selects an option
- **THEN** the answer is autosaved and the matching sidebar number is marked answered

#### Scenario: Player jumps between questions

- **WHEN** the player clicks a sidebar question number
- **THEN** that question becomes the active question without leaving the page

#### Scenario: All questions are answered

- **WHEN** every question has an answer
- **THEN** the answer `Final Submit` becomes available
