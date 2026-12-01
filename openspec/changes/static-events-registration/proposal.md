# Proposal

## Why

The six canonical events are fixed and the dedicated admin Events page exposes editable event details, so it should be removed entirely. The operational registration open/close switch still needs an admin home; it belongs on `/admin/registrations`, where registration work already happens.

Non-goals: no changes to event seed data, schema, auth, public event pages, registration APIs, dependencies, or migrations; no removal of the registration switch; no enabling create/delete.

Acceptance criteria:
- `app/admin/events/page.tsx` is deleted and the Events item is removed from the admin sidebar, leaving nine destinations.
- `/admin/registrations` shows one canonical event registration control with a `registrationOpen` checkbox and explicit save action.
- `updateEventAction` and API `PATCH` write only `registrationOpen`; closing registration still calls `lockTeamsForEvent` and audits `event.update`.
- Canonical-slug filtering and HTTP 405 POST/DELETE behavior remain unchanged.
- Focused tests, lint, typecheck, build, and the full test suite pass.

## What Changes

- Delete the admin Events page and remove its sidebar link.
- Add a registration-controls card to `/admin/registrations`, filtered to canonical event slugs.
- Narrow `updateEventAction` to `id` + `registrationOpen` and revalidate `/admin/registrations`.
- Narrow API `PATCH` to write only `registrationOpen`, ignoring unsupported fields and returning 400 when none is supplied.
- Update tests for the new page location, nine-item sidebar, and narrowed write contract.

## Capabilities

### New Capabilities

- `event-administration`: admin contract for fixed event details and registration-only operational writes.

### Modified Capabilities

None. No published capability specs exist in this repository.

## Impact

Affected files: deleted `app/admin/events/page.tsx`; modified `lib/admin-navigation.ts`, `app/admin/registrations/page.tsx`, `app/admin/actions.ts`, `app/api/admin/events/[id]/route.ts`, and tests. No schema migration, dependency, auth, API listing, or public-site change.
