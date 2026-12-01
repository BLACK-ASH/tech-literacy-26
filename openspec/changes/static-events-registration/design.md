## Context

The approved short design is `docs/superpowers/specs/2026-11-30-static-events-registration-toggle-design.md`. The six canonical events come from `lib/event-seed-data.ts`. Create and delete are already disabled with HTTP 405. The user chose to remove the dedicated admin Events page and its sidebar link, moving the registration switch to `/admin/registrations`.

## Goals / Non-Goals

Goals: delete `/admin/events`, remove its sidebar destination, host canonical registration controls on `/admin/registrations`, narrow writes to `registrationOpen`, and preserve team-lock/audit/canonical/405 behavior.

Non-Goals: seed/schema/route/auth/public-page/dependency changes, removing the registration switch, enabling create/delete, new migration.

## Decisions

- **Delete the page:** remove `app/admin/events/page.tsx`; do not add a read-only replacement.
- **Sidebar:** remove the Events item from `lib/admin-navigation.ts`, leaving nine destinations.
- **Registration home:** `/admin/registrations` filters events with `CANONICAL_EVENT_SLUGS` and renders one checkbox form per canonical event using `updateEventAction`.
- **Explicit save:** use a `Save` button rather than auto-submit on toggle.
- **Narrowed action:** keep `updateEventAction`, read only `id` and `registrationOpen`, lock teams when false, audit `event.update` with only that field, and revalidate `/admin/registrations`.
- **Narrowed PATCH:** build data only from `registrationOpen`, ignore unsupported fields, and return HTTP 400 when no supported field is present.
- **Tests:** move page-source assertions from the deleted file to `app/admin/registrations/page.tsx`, update sidebar expectations to nine items, and assert narrowed write paths.

## Risks / Trade-offs

- Ignoring unsupported PATCH fields means a stale caller could receive 200 without its requested detail change; intentional for fixed events.
- The 400 for empty PATCH is a small contract tightening; no known caller sends only detail fields to PATCH.
- Deleting the Events page removes a bookmarked admin URL; the user explicitly accepted this.
- Browser smoke is skipped because the user is manually testing; verification is test/lint/typecheck/build based.

## Migration Plan

No data or schema migration. Deploy as a normal code change. Former `/admin/events` bookmarks no longer resolve; registration controls are available on `/admin/registrations`.

## Dependencies

Existing Next.js App Router, server actions, Prisma, Tailwind classes, and node:test. No new package, schema, GSAP, or migration.

## File Ownership and Shared Files

- Delete `app/admin/events/page.tsx`.
- Modify `lib/admin-navigation.ts` (sidebar list), `app/admin/registrations/page.tsx` (registration controls), `app/admin/actions.ts` (narrow action), `app/api/admin/events/[id]/route.ts` (narrow PATCH), and affected tests.
- No other product files are modified.
