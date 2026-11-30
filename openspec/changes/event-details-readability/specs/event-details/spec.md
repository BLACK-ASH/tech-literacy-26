# Spec Delta

## Purpose

Defines the public event detail experience: grounded, readable event briefs and a privacy-limited roster of registered player names.

## ADDED Requirements

### Requirement: Grounded long-form event content

Each canonical event detail page SHALL present long-form content whose facts come from `EVENTS_DETAILS.md`, written for players.

#### Scenario: Canonical event pages include documented detail

- **WHEN** a visitor opens any of the six canonical event detail pages
- **THEN** the page shows the documented overview, workflow and event-specific format, evaluation and rule sections for that event in player-facing language

#### Scenario: No invented event facts

- **WHEN** the long-form content for a canonical event is reviewed against `EVENTS_DETAILS.md`
- **THEN** every stated fact is supported by that document and unresolved values are described as configured for the event rather than given a fixed number

### Requirement: Readable event detail presentation

Long-form event content SHALL use readable body typography, a clear heading hierarchy, restrained line length and generous vertical spacing.

#### Scenario: Detail copy reads as an article

- **WHEN** a visitor opens a canonical event detail page
- **THEN** the long-form copy appears in a single readable column with section headings and spaced paragraphs or lists rather than a dense multi-column panel grid

#### Scenario: Mobile typography stays readable

- **WHEN** the page is viewed at 390px width
- **THEN** headings, body text and lists remain legible and stacked without horizontal scrolling

### Requirement: Distinct event shells preserved

Each event detail page SHALL keep its existing visual identity while using the shared readable content structure.

#### Scenario: Event identities remain distinct

- **WHEN** a visitor compares the six canonical event detail pages
- **THEN** each page keeps its own artwork, accent and hero composition while presenting the shared long-form content structure

#### Scenario: Existing interactions remain available

- **WHEN** an authenticated visitor opens an event detail page
- **THEN** registration or unregistration controls, login prompts, team-management links where applicable, and published announcements remain available and functional

### Requirement: Public registered-player roster

Every event detail page SHALL display a public roster of active registrations using only each player's display name.

#### Scenario: Roster shows only display names

- **WHEN** a visitor opens any event detail page with active registrations
- **THEN** the roster shows each registered player's `playerName` and no other identity fields

#### Scenario: Sensitive player fields are absent

- **WHEN** an event detail page with registered players is inspected in rendered output and supplied data
- **THEN** no `fullName`, email address, roll number, user id or registration status detail appears in the public roster

#### Scenario: No active registrations

- **WHEN** a visitor opens an event detail page with no active registrations
- **THEN** the roster shows a neutral empty state instead of an error or blank panel

### Requirement: Clean runtime presentation

Detail pages SHALL render without browser console errors or motion-setup warnings caused by the page.

#### Scenario: No console warnings

- **WHEN** a visitor opens a canonical event detail page in a browser
- **THEN** the browser console contains no error or motion-setup warning originating from that page
