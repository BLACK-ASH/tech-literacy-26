# Spec Delta

## Purpose

Event details are fixed information for the six canonical events; the admin Events page is removed, and only the registration open/closed state remains writable from the registrations page.

## ADDED Requirements

### Requirement: Admin Events page removed
The admin console SHALL NOT expose a dedicated `/admin/events` page or a sidebar destination linking to it. The remaining admin sidebar SHALL contain the nine other existing destinations.

#### Scenario: Admin views the sidebar
- **WHEN** an authenticated administrator opens any admin page
- **THEN** no Events destination appears in the sidebar and the nine remaining destinations are present

#### Scenario: Former Events URL is requested
- **WHEN** an administrator requests `/admin/events`
- **THEN** the deleted page is no longer served by the application

### Requirement: Registration controls on registrations page
`/admin/registrations` SHALL present one registration control per canonical event, with a `registrationOpen` checkbox and an explicit save action. The event list used by this page SHALL be limited to canonical event slugs.

#### Scenario: Admin opens registrations
- **WHEN** an authenticated administrator opens `/admin/registrations`
- **THEN** each canonical event has a visible registration control and no non-canonical event is listed

#### Scenario: Admin closes registration
- **WHEN** an administrator unchecks registration open and saves for a canonical event
- **THEN** only `registrationOpen` is written, teams are locked when it becomes false, and an `event.update` audit entry records that field

#### Scenario: Admin opens registration
- **WHEN** an administrator checks registration open and saves
- **THEN** only `registrationOpen` is written and no team lock occurs

### Requirement: Narrowed write paths
`updateEventAction` and the event-by-id API `PATCH` handler SHALL accept and write only `registrationOpen` from event mutation input. They SHALL NOT write description, venue, schedule, slug, name, category, mode, participation type, duration, rules, instructions, preparation description, or published state.

#### Scenario: Server action receives extra fields
- **WHEN** `updateEventAction` is submitted with extra form fields
- **THEN** those fields are ignored and only `registrationOpen` is persisted

#### Scenario: API PATCH receives extra fields
- **WHEN** API `PATCH /api/admin/events/[id]` receives extra JSON fields
- **THEN** those fields are ignored and only `registrationOpen` is persisted

#### Scenario: API PATCH has no supported field
- **WHEN** API `PATCH` receives no `registrationOpen` value
- **THEN** it returns HTTP 400 and performs no event update

### Requirement: Preservation of fixed-event rules
Canonical-slug filtering, admin authorization, HTTP 405 responses for POST and DELETE, and the fixed-event error message SHALL remain unchanged.

#### Scenario: Non-canonical event
- **WHEN** an admin targets an event whose slug is not canonical
- **THEN** the request is rejected as before

#### Scenario: Create or delete is attempted
- **WHEN** an admin calls the events POST or event-by-id DELETE API
- **THEN** the existing HTTP 405 fixed-event response is returned
