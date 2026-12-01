# Proposal

## Why

Admin pages currently expose their destinations only through cards on `/admin`; once inside a section there is no persistent way to move between sections or go back, and the live control room makes that gap especially costly. Signed-in players also have no persistent Arena destination: they must know and type `/join` or wait for an active session card before they can enter an arena.

This change gives administrators a shared admin shell with persistent navigation and a consistent Back action on every admin screen, and gives signed-in players a persistent Arena link from the global menu and the dashboard header. The outcome is that both roles can reach primary destinations without memorising URLs, at desktop and phone widths, without changing any route, data, or auth behavior.

Non-goals: no new admin sections, no admin create/delete event flows, no changes to form actions, queries, auth rules, API contracts, schema, dependencies, GSAP, pass-code join, active-session buttons, or control-room polling/confirmation/score/announcement behavior.

Acceptance criteria:
- All nine admin destinations, including Overview and the session control room, are reachable from a persistent sidebar, and the current section is visibly marked. The later `static-events-registration` change removes the Events item from this change's original list.
- Every admin screen, including `/admin` and the control room, has a working Back action that falls back safely when browser history is unavailable.
- At 390px the sidebar collapses and primary navigation causes no horizontal page overflow.
- A signed-in non-admin player sees an Arena link to `/join` in the global menu and on the dashboard header; an admin does not get the player Arena link.
- Existing admin and player flows remain unchanged apart from the removal of the duplicate navigation card grid on `/admin`.

## What Changes

- Add a shared client-side admin shell that wraps every `/admin` page with a sidebar, active-section state, a mobile menu toggle, and a Back action.
- Add a tiny pure navigation helper for the sidebar item list, active-section resolution, and Back destination resolution.
- Keep `/admin` stat cards, remove its duplicate navigation card grid, and leave each admin page's existing content and server actions untouched.
- Add an Arena link to `/join` in the global signed-in player menu and in the dashboard header, leaving admin navigation and existing active-session buttons as they are.
- Add focused runtime tests for navigation resolution and source/structure tests for the rendered shells and links.

## Capabilities

### New Capabilities

- `app-navigation`: persistent, role-appropriate primary navigation for the admin console and the signed-in player arena entry points, including active-section indication, safe Back behavior, and small-screen operability.

### Modified Capabilities

None. No published capability specs exist yet, and this change adds a cohesive new navigation capability rather than altering an existing requirement set.

## Impact

Affected files and modules at a high level: `app/admin/layout.tsx`, `app/admin/page.tsx`, a new `components/admin/admin-shell.tsx`, a new `lib/admin-navigation.ts`, `components/public/nav-overlay.tsx`, `app/dashboard/page.tsx`, and focused tests plus OpenSpec design/planning artifacts. No API contract, external system, dependency, database schema, or migration is affected. The control room is a wrapped child of the shell and must keep its 5-second polling, confirmation dialogs, score rendering, and announcement composer unchanged.
