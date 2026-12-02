# typing-viewport Specification

## Purpose

Keep the active Keyboard Ninjas passage readable when it is taller than the screen.

## Requirements

### Requirement: Passage stays within a bounded viewport

The typing arena SHALL render the active passage inside a vertically bounded viewport and SHALL clip passage content that exceeds the viewport instead of expanding the page indefinitely.

#### Scenario: Passage is taller than the viewport

- **WHEN** the rendered passage exceeds the viewport height
- **THEN** the passage is clipped to the viewport and does not grow the panel beyond it

### Requirement: Current character remains visible

The typing arena SHALL automatically scroll the passage viewport so the current character stays visible as the player types, revealing later text as earlier text is completed.

#### Scenario: Player types through wrapped lines

- **WHEN** the current character moves to a line below the visible band
- **THEN** the viewport scrolls to bring that line into view

#### Scenario: Player starts or restarts a round

- **WHEN** a round begins with an empty or restored draft
- **THEN** the viewport shows the current character without requiring manual scrolling

### Requirement: Full passage remains available

The typing arena SHALL keep the complete passage text in the document for accessibility and exact-match completion.

#### Scenario: Assistive technology reads the passage

- **WHEN** the passage is displayed in the bounded viewport
- **THEN** the complete passage text remains available to assistive technology
