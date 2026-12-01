# Static events with registration toggle — 2026-11-30

## Intent

The six canonical events are fixed. The dedicated admin Events page and its sidebar link are being removed because event details are static information. The operational registration open/close control moves to `/admin/registrations`, where admins already manage registrations.

## Goals

- Delete `/admin/events` and remove its sidebar destination.
- Show canonical event registration controls on `/admin/registrations`.
- Keep all event detail writes disabled; only `registrationOpen` remains writable.
- Preserve canonical-slug filtering, team locking on close, audit logging, and POST/DELETE 405 behavior.

## Non-goals

- No changes to event seed data, schema, auth, public event pages, registration APIs, dependencies, or migrations.
- No removal of the registration open/close capability.
- No new dependency, migration, or GSAP.

## Approaches

1. **Chosen — remove the page, move the switch.** Delete the admin Events page, drop its sidebar link, and add a registration-controls card to `/admin/registrations`. Narrow the server action and API `PATCH` to `registrationOpen`. This removes the CRUD-looking surface entirely while keeping the operational control where registration work already happens.
2. Keep a read-only `/admin/events` page with the switch. Rejected by the user: the page should be removed, not made read-only.
3. Drop the switch entirely. Rejected by the user: registration open/close must remain available.

## Decisions

- Delete `app/admin/events/page.tsx`.
- Remove `{ label: "Events", href: "/admin/events" }` from `lib/admin-navigation.ts`, leaving nine admin destinations.
- `/admin/registrations` filters its event list with `CANONICAL_EVENT_SLUGS` and renders one registration form per canonical event using `updateEventAction`.
- `updateEventAction` keeps its name and canonical-slug guard, reads only `id` and `registrationOpen`, locks teams when false, audits `event.update` with only that field, and revalidates `/admin/registrations`.
- API `PATCH` builds its update data only from `registrationOpen`; unsupported fields are ignored; a request with no supported field returns HTTP 400.
- Tests that referenced the deleted page move their source assertions to the registrations page and assert the Events sidebar item is gone.

## Constraints / compatibility

- Public `/events` navigation and event detail pages stay unchanged.
- Canonical-slug filtering remains on admin registration surfaces and API mutation paths.
- POST and DELETE remain HTTP 405 with the existing fixed-event error.
- Focused tests, lint, typecheck, build, and full test suite must pass.

## What is left to the builder

Update OpenSpec artifacts, implement with TDD, and verify on the final tree.
