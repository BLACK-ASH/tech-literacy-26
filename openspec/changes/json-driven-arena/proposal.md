# Proposal

## Why

Joining any session currently sends the player to the same generic code arena, even though distinct quiz and typing clients already exist. Event content and marks are authored through an admin “Challenges & Scoring” page, but the desired source of truth is repo JSON so each event has deterministic test content and each question carries its marks.

This change routes each canonical event to its correct arena, seeds arena content and scoring settings from JSON, removes the admin authoring page, and adds best-effort fullscreen/inspect deterrents. UI Battle and Lackathon are not arena events and must not expose arena sessions or arena entry.

Non-goals: no schema migration, no new dependency, no admin JSON editor/upload, no reliable DevTools lockdown, no public event page changes, no auth/pass-code changes, no admin console or post-session history work, and no changes to session lifecycle or hidden-test/correctOption safety.

Acceptance criteria:
- Joining or opening an active session routes Code Rush and Bug Hunt to `/arena/<id>`, Tech Quiz Arena to `/quiz/<id>`, and Keyboard Ninjas to `/typing/<id>`; manually typed wrong arena URLs redirect to the correct route.
- Four repo JSON files provide deterministic test content and marks for those events; seeding replaces existing content rows for those events and sets the documented scoring settings.
- UI Battle and Lackathon cannot create an arena session and show no arena entry in join/dashboard; their public registration pages remain unchanged.
- The admin Challenges page and its sidebar item are gone.
- Fullscreen is requested only after successful join/check-in, never on a failed pass code or unauthenticated attempt; denial still permits entry.
- Live arena applies best-effort context-menu and DevTools shortcut deterrents without false-positive auto-termination.

## What Changes

- Add one JSON content file per arena event, a validated loader, and seed wiring that replaces content for only those four events with stable IDs.
- Add an event-to-arena routing helper and use it from join, dashboard, and arena page guards.
- Remove the admin Challenges authoring page and sidebar item; leave backend actions/APIs temporarily for compatibility.
- Block arena-session creation for UI Battle and Lackathon and hide their arena entry points.
- Request fullscreen on successful arena entry and add best-effort inspect deterrents inside the live arena.
- Add focused tests for JSON validation, routing, session creation rejection, structural removals, and fullscreen/deterrent markers.

## Capabilities

### New Capabilities

- `arena-experience`: event-specific arena routing, JSON-sourced playable content and marks, and bounded browser hardening for live arena sessions.

### Modified Capabilities

None. No published capability specs exist yet; this is a cohesive new behavior boundary.

## Impact

Affected modules: `prisma/arena-content/*.json`, `lib/arena-content.ts`, `lib/arena-routing.ts`, `prisma/seed.ts`, `app/join/page.tsx`, `app/dashboard/page.tsx`, `app/arena/[sessionId]/page.tsx`, `app/quiz/[sessionId]/page.tsx`, `app/typing/[sessionId]/page.tsx`, `app/admin/sessions/page.tsx`, `app/admin/actions.ts`, `app/api/admin/sessions/route.ts`, `lib/admin-navigation.ts`, deletion of `app/admin/challenges/page.tsx`, and focused tests. No API contract for public clients changes except that unsupported events can no longer create arena sessions. No dependency, schema, migration, or GSAP change.
