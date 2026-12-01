## Context

The approved design is `docs/superpowers/specs/2026-11-30-admin-navigation-design.md`. The proposal and delta spec define the observable outcome; this document records how it is built. The repository is a Next.js App Router project with server-rendered admin pages and server actions, a client control room with 5000ms polling, and an existing client `NavOverlay` with GSAP animation. There are no published capability specs in `openspec/specs`, so this change introduces `app-navigation`.

## Goals / Non-Goals

Goals: one shared admin shell with persistent navigation and Back; active-section marking including the control room; a compact 390px menu; persistent `/join` Arena links for signed-in non-admin players in the global menu and dashboard header; focused runtime/source verification.

Non-Goals: new admin sections, routes, queries, mutations, auth checks, schema changes, dependencies, GSAP additions, event create/delete, changes to pass-code or active-session flows, and control-room behavior changes.

## Decisions

- **Shared client shell:** `components/admin/admin-shell.tsx` is a client component that renders the sidebar/mobile toggle/Back around `children`. Rationale: one place owns navigation state on every admin route without touching each page's server logic. Alternative: editing every page or a server-only layout; rejected because active state, Back history, and the 390px toggle need client state.
- **Tiny pure helpers:** `lib/admin-navigation.ts` exports the sidebar item list, `activeSectionForPath(path)`, and `backDestinationForPath(path)`. Rationale: path matching and fallbacks are testable without a renderer. Alternative: inline logic in the shell; rejected because the control-room and overview cases are easy to get subtly wrong.
- **Layout integration:** `app/admin/layout.tsx` wraps `children` in `AdminShell` and keeps its existing `app-stage`/`app-stage--admin` container behavior. `app/admin/page.tsx` keeps stat cards and drops only the duplicate section-card navigation grid. Rationale: navigation is persistent and the overview becomes a dashboard, not a second menu.
- **Sidebar contract:** nine links after `static-events-registration` supersedes the original ten-item list: Overview `/admin`, Players `/admin/players`, Registrations `/admin/registrations`, Teams `/admin/teams`, Sessions `/admin/sessions`, Challenges `/admin/challenges`, Results `/admin/results`, Announcements `/admin/announcements`, Audit Logs `/admin/audit`. Active state uses `usePathname()`; any `/admin/sessions/<id>` control-room path marks Sessions active. Rationale: a reasonable admin expects the current section to stay highlighted even inside a detail view.
- **Back contract:** `router.back()` is used when history can go back; otherwise the shell falls back to `/admin`, with `/admin/sessions` preferred in a control room and `/dashboard` on `/admin`. Rationale: Back must work on a cold load, where `router.back()` alone would leave the app. Text labels only; no icon dependency.
- **Small-screen behavior:** a toggle button opens a collapsible menu at 390px; primary navigation remains operable with no horizontal page overflow. Rationale: the spec requires phone-width usability.
- **Player Arena links:** `components/public/nav-overlay.tsx` adds an Arena link to `/join` for signed-in non-admin users only; `app/dashboard/page.tsx` adds an Arena button to `/join` beside the email chip. Existing active-session buttons and pass-code flow are untouched. Rationale: players need a persistent route into Arena without manual URL typing, while admins and existing flows stay as they are.
- **No behavior changes elsewhere:** server actions, data queries, auth, control-room polling/confirmation/score/announcement behavior, and existing GSAP in `NavOverlay` are preserved. Rationale: the request is navigation only.

## Risks / Trade-offs

- `router.back()` can return to an unrelated external page if history is not owned by the app; the fallback only applies when there is no app history. Accepted because the design explicitly chose history-first Back.
- `NavOverlay`'s signed-in detection is currently derived from `authLabel !== "Login"`; adding a role-aware condition must not break anonymous or admin rendering. Covered by focused tests.
- The admin shell wraps client-side navigation state around server pages; a misplaced provider or bad path prefix could mark the wrong section. Covered by pure helper tests plus a source-level layout check.
- No browser automation is guaranteed in this environment; source/runtime helper tests are the primary evidence, with manual browser smoke recorded as a limitation if unavailable.

## Migration Plan

No data or schema migration. Deployment is a normal code deploy. Existing bookmarked admin URLs and pass-code links continue to work. The only visible change on `/admin` is removal of the redundant section-card grid.

## Dependencies

Uses the existing Next.js App Router, React client components, `usePathname`/`useRouter`, Tailwind classes, and existing UI conventions. No new package, schema migration, or GSAP usage.

## File Ownership and Shared Files

- `components/admin/admin-shell.tsx` and `lib/admin-navigation.ts` are new files owned by this change.
- `app/admin/layout.tsx` and `app/admin/page.tsx` are admin-presentational files; only their shell/nav markup changes.
- `components/public/nav-overlay.tsx` is shared with public pages; only the conditional Arena link and its signed-in/non-admin gate change.
- `app/dashboard/page.tsx` is shared with the player dashboard; only a header Arena button is added.
- Tests own their files under `tests/`. Product code outside this list is not modified.
