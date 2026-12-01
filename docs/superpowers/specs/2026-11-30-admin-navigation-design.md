# Admin and player navigation design — 2026-11-30

## Intent

Admin screens currently rely on cards on `/admin` for navigation, and each screen is a standalone page. The admin needs a persistent sidebar and a consistent way back from every screen, including the session control room. Players also have no persistent Arena link: the dashboard only shows entry for active sessions, so the pass-code page must be typed manually. This is a navigation/UX change only.

Text sketch — admin:

```text
┌──────────────┬────────────────────────────────────────────┐
│ Admin        │  ← Back                                    │
│              │                                            │
│ Overview     │  Page heading and existing content          │
│ Players      │                                            │
│ Registrations│                                            │
│ ...          │                                            │
└──────────────┴────────────────────────────────────────────┘
```

Text sketch — player dashboard:

```text
Player Dashboard                         [Arena]  user@example.com
Join Arena        ← shown only for active sessions, unchanged
```

At narrow widths the admin sidebar becomes a collapsible menu above the content.

## Goals

- One shared admin shell provides navigation to all nine admin destinations including Overview.
- The active admin section is visibly marked.
- Every admin screen has a “Back” control.
- The shell wraps pages without changing their data logic or forms.
- Signed-in players have a persistent Arena link to `/join` from the global menu and dashboard header.

## Non-goals

- No changes to admin actions, routes, queries, or authorization.
- No new admin sections or event creation/deletion controls.
- No redesign of page contents or tables beyond removing the duplicate `/admin` navigation card grid.
- No new dependency, schema migration, GSAP, or public-site navigation change beyond the two Arena links.
- No change to pass-code join behavior or the existing active-session buttons on the dashboard.

## Approaches

1. **Chosen — shared client shell in `app/admin/layout.tsx`, plus links into existing nav surfaces.** One small client component renders the sidebar and Back button, reads the current path for active state, and uses router history with safe fallbacks. The global `NavOverlay` gets an Arena link for signed-in non-admin users, and the dashboard header gets a second visible Arena link. Best consistency with minimal surface area; server components inside the shell continue to work as children.
2. Server-rendered sidebar with fixed links and a static Back link on every page. No client JS, but no active link state and the control room’s Back destination cannot reflect where the admin came from without duplicating logic on each page.
3. Keep the `/admin` cards and add only a Back link per page. Least code, but navigation is duplicated and the user’s core complaint remains.

## Decisions

- Add `components/admin/admin-shell.tsx` as a small client component. It owns the sidebar, active-link state, mobile collapse state, and Back button.
- Add a tiny pure helper `lib/admin-navigation.ts` exporting the sidebar item list, `activeSectionForPath(path)`, and `backDestinationForPath(path)` so tests can assert active-section and fallback behavior without rendering the client shell.
- Add nine sidebar links after `static-events-registration` supersedes the original list: Overview, Players, Registrations, Teams, Sessions, Challenges, Results, Announcements, Audit Logs. All remaining destinations stay reachable.
- `app/admin/layout.tsx` wraps `children` in `AdminShell`. No page needs to render the shell itself.
- `/admin` keeps its existing stat cards but drops the duplicate navigation card grid.
- Back button: use `router.back()` when history exists; otherwise route to `/admin`. For `/admin/sessions/[id]`, prefer `/admin/sessions` so “Back from control room” is predictable. On `/admin`, show “Back to site” to `/dashboard`.
- Sidebar uses existing Tailwind classes and text labels only; no icon dependency.
- Mobile: a collapsible menu with a labeled toggle; primary navigation remains reachable at 390px without horizontal page overflow.
- Active state uses `usePathname()` and marks the nearest matching section, including control rooms under Sessions.
- Player Arena navigation: `NavOverlay` adds an `Arena` link to `/join` only for signed-in non-admin users; the dashboard header adds an `Arena` button to `/join` beside the email chip. Existing active-session “Join Arena” / “Enter Arena” cards remain unchanged.

## Constraints / compatibility

- Preserve existing server-rendered pages and form actions; the shell must not fetch admin data or duplicate `requireAdmin()`.
- Do not change the control room’s 5000ms polling, confirmation flow, score display, or announcement behavior.
- Do not add GSAP to the admin shell. The existing `NavOverlay` GSAP usage stays as-is; adding one link to it must not change its animation behavior.
- No new package, no schema migration, no GSAP addition.
- Update tests to cover shell links, active section resolution, Back destinations, `/admin` card-grid removal, and both player Arena links. Focused tests plus lint/build/full suite must pass.
- OpenSpec change is mandatory before implementation because this is a non-trivial behavior change; it will record proposal, delta spec, design, and tasks.

## What is left to the builder

Create the OpenSpec change, then a task-by-task implementation plan, then implement and verify. Any visual polish beyond the shell and Arena links described here is out of scope.
