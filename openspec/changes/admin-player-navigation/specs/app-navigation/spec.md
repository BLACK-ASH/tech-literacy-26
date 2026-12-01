# Spec Delta

## Purpose

Persistent primary navigation lets administrators move between every admin destination and return safely, and lets signed-in players reach the arena entry flow without typing a URL.

## ADDED Requirements

### Requirement: Persistent admin navigation
The admin console SHALL present a persistent sidebar containing exactly these nine destinations: Overview, Players, Registrations, Teams, Sessions, Challenges, Results, Announcements, and Audit Logs. The Events destination originally listed here is removed by the later `static-events-registration` change, which supersedes this list. Every admin page, including the session control room, SHALL be wrapped by this navigation shell without changing the page's data, actions, or authorization behavior.

#### Scenario: Admin opens a section page
- **WHEN** an authenticated administrator opens any `/admin` page or `/admin/sessions/<id>`
- **THEN** the nine sidebar destinations are visible and each destination links to its existing route

#### Scenario: Admin opens the overview
- **WHEN** an authenticated administrator opens `/admin`
- **THEN** the page still shows its existing statistics and no duplicate navigation card grid

### Requirement: Visible active destination
The navigation shell SHALL visibly mark the sidebar destination that matches the current path. A session control room path under `/admin/sessions/<id>` SHALL mark Sessions as active.

#### Scenario: Current section is marked
- **WHEN** an administrator views `/admin/players`
- **THEN** Players is visibly marked as the active destination and other destinations are not marked active

#### Scenario: Nested control room is marked
- **WHEN** an administrator views `/admin/sessions/<id>`
- **THEN** Sessions is visibly marked as the active destination

### Requirement: Safe Back action
Every admin screen SHALL provide a Back control. The control SHALL use available browser history when present; when history is unavailable it SHALL navigate to `/admin`. For a session control room, the fallback SHALL be `/admin/sessions`. On `/admin`, the control SHALL instead be a link to `/dashboard`.

#### Scenario: Back from a section page
- **WHEN** an administrator activates Back on a non-overview admin page after navigating there from another admin page
- **THEN** the browser returns to the previous page

#### Scenario: Back without usable history
- **WHEN** an administrator opens a non-control-room admin page directly and activates Back with no usable in-app history
- **THEN** the administrator is taken to `/admin`

#### Scenario: Back from the control room without usable history
- **WHEN** an administrator opens `/admin/sessions/<id>` directly and activates Back with no usable in-app history
- **THEN** the administrator is taken to `/admin/sessions`

#### Scenario: Back from overview
- **WHEN** an administrator activates Back on `/admin`
- **THEN** the administrator is taken to `/dashboard`

### Requirement: Small-screen admin navigation
At a 390px viewport, the admin navigation SHALL be reachable through a visible toggle and SHALL not cause horizontal overflow of the page's primary controls.

#### Scenario: Narrow viewport menu
- **WHEN** a 390px viewport displays an admin page
- **THEN** a menu toggle is visible and the nine destinations can be opened and followed from the menu

### Requirement: Persistent player Arena link
A signed-in non-admin player SHALL have an Arena link to `/join` in the global navigation menu and on the dashboard header, independently of whether an active session exists. An administrator SHALL NOT receive the player Arena link in either location. Existing active-session join buttons SHALL remain unchanged.

#### Scenario: Signed-in player opens the global menu
- **WHEN** a signed-in non-admin player opens the global navigation menu
- **THEN** an Arena link to `/join` is present alongside the existing links

#### Scenario: Signed-in player views the dashboard
- **WHEN** a signed-in non-admin player views the dashboard with no active sessions
- **THEN** an Arena link to `/join` is visible in the dashboard header

#### Scenario: Administrator views player navigation surfaces
- **WHEN** an authenticated administrator views the global menu and dashboard header
- **THEN** no player-specific Arena link to `/join` is added by this change

### Requirement: Preservation of existing flows
This navigation change SHALL NOT alter routes, server actions, API responses, authentication rules, database schema, dependencies, active-session buttons, pass-code join behavior, or the control room's polling, confirmation dialogs, score display, and announcement composer.

#### Scenario: Existing arena flow remains available
- **WHEN** a player uses an existing active-session join button or submits a pass code on `/join`
- **THEN** the existing behavior and destination remain unchanged

#### Scenario: Control room remains functional
- **WHEN** an administrator starts, pauses, resumes, extends, stops, or announces from the control room
- **THEN** the existing behavior and audit effects remain unchanged
