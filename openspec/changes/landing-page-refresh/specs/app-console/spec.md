# Spec Delta

## Purpose

The authenticated arena, player dashboard, and admin console share the dark editorial TLD visual identity with the public site while preserving competitive workflows and data operations.

## ADDED Requirements

### Requirement: Consistent authenticated visual identity

Every authenticated arena, dashboard, and admin screen SHALL use the same dark charcoal and electric-violet TLD identity as the public site: large editorial typography, monospaced uppercase eyebrows, hairline borders, accent marks, and restrained event accents. Generic rounded card grids and small dashboard-style headings SHALL NOT be the primary visual language.

#### Scenario: Visitor moves from public site to dashboard
- **WHEN** an authenticated visitor opens `/dashboard` after viewing `/` or `/events`
- **THEN** the dashboard uses the same palette, typography scale, hairline panels, and mono label treatment as the public experience.

#### Scenario: Admin opens console
- **WHEN** an administrator opens any `/admin` screen
- **THEN** the screen uses the shared authenticated visual system and preserves all existing data and actions.

### Requirement: Arena stage preserves workflow

Arena screens SHALL apply the shared visual system without altering session joining, timers, draft saving, Monaco editing, run/submit actions, quiz autosave, typing scoring, registration gates, or incident/exit guards. Waiting, error, ended, warning, and exit states SHALL use the same stage language as live screens.

#### Scenario: Player joins a seeded session
- **WHEN** a registered player joins a session and opens `/arena/<sessionId>`
- **THEN** the arena stage shows the event accent and existing challenge, editor, output, timer, and action controls remain functional.

#### Scenario: Player sees a non-live state
- **WHEN** a player encounters a waiting, ended, error, warning, or exit-confirmation state
- **THEN** the message appears in a stage-styled panel with mono status text and the existing available actions remain usable.

### Requirement: Event-accent continuity in arena

Each live arena screen SHALL use the accent assigned to its event in the shared visual metadata, while the violet TLD identity remains dominant. Join screens without a resolved event SHALL use the default violet accent.

#### Scenario: Player opens a quiz session
- **WHEN** a player opens a Tech Quiz Arena session
- **THEN** the stage uses the Tech Quiz Arena accent and retains the quiz controls and autosave behavior.

#### Scenario: Player opens a typing session
- **WHEN** a player opens a Keyboard Ninjas session
- **THEN** the stage uses the Keyboard Ninjas accent and retains the passage, typing input, and scoring behavior.

### Requirement: No decorative console motion

Authenticated arena, dashboard, and admin screens SHALL NOT add GSAP, scroll-driven animation, entrance choreography, or decorative motion. Existing essential status feedback SHALL remain unchanged.

#### Scenario: Player starts a timed session
- **WHEN** a player is in a live timed arena session
- **THEN** no decorative animation runs and all functional feedback remains visible.

#### Scenario: Operating system prefers reduced motion
- **WHEN** a reduced-motion user opens any arena, dashboard, or admin screen
- **THEN** the screen remains fully readable and no non-essential motion is introduced.

### Requirement: Responsive console layout

Authenticated arena, dashboard, and admin screens SHALL remain readable and operationally usable at 390px width with no horizontal overflow. Controls, tables, forms, and editor panels SHALL stack or scroll within their panels rather than forcing page overflow.

#### Scenario: Mobile player opens the arena
- **WHEN** a player opens an arena screen at 390px width
- **THEN** the stage, controls, and output fit the viewport without horizontal page scrolling.

#### Scenario: Mobile user opens dashboard or admin
- **WHEN** a user opens dashboard or admin screens at 390px width
- **THEN** headings, forms, lists, and actions remain readable and no horizontal page scrolling occurs.
