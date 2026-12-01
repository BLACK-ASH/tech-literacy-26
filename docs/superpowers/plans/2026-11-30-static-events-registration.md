# Static Events Registration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the admin Events page and sidebar link, and keep only a registration open/close control on `/admin/registrations`.

**Architecture:** Delete the Events page, drop it from the sidebar, add canonical event registration forms to the registrations page, and narrow both server action and API PATCH to write only `registrationOpen`.

**Tech Stack:** Next.js App Router, React server components, Prisma, Tailwind classes, node:test.

**Spec:** `openspec/changes/static-events-registration/specs/event-administration/spec.md`; design: `openspec/changes/static-events-registration/design.md`; short design: `docs/superpowers/specs/2026-11-30-static-events-registration-toggle-design.md`.

## Global Constraints

- Delete `/admin/events`; no read-only replacement.
- Admin sidebar has nine destinations with no Events item.
- Registration controls appear only on `/admin/registrations`, filtered to canonical slugs.
- Only `registrationOpen` may be written.
- Closing registration still calls `lockTeamsForEvent` and audits `event.update`.
- Canonical-slug guard and POST/DELETE HTTP 405 behavior stay unchanged.
- No new dependency, schema migration, GSAP, auth change, or public-page change.
- Browser smoke is skipped because the user is manually testing; record that limitation.

## Review Focus

- Deleted route must not be referenced by sidebar or tests — assert no Events item and no page file.
- Canonical filtering on registrations page must not leak non-canonical events — assert `CANONICAL_EVENT_SLUGS` in event query.
- Extra PATCH fields must not be persisted — assert no detail data keys in handler.
- Unchecked checkbox must close registration and lock teams — assert false path and `lockTeamsForEvent`.
- Missing registrationOpen in PATCH must not create an empty audit entry — assert HTTP 400 path.

---

### Task 1: Remove page, move registration controls, narrow writes

**Files:**
- Delete: `app/admin/events/page.tsx`
- Modify: `lib/admin-navigation.ts`
- Modify: `app/admin/registrations/page.tsx`
- Modify: `app/admin/actions.ts`
- Modify: `app/api/admin/events/[id]/route.ts`
- Test: `tests/admin-events-fixed.test.ts`, `tests/admin-navigation.test.ts`, `tests/admin-shell.test.ts`, `tests/admin-theme.test.ts`

**Interfaces:**
- Consumes: `CANONICAL_EVENT_SLUGS`, `isCanonicalEventSlug`, `prisma.event`, `lockTeamsForEvent`, `auditLog`, `requireAdmin`, `Button`, `Card`.
- Produces: nine-item sidebar; registration-controls card on `/admin/registrations`; `updateEventAction` writes only `registrationOpen`; API PATCH writes only `registrationOpen` and returns 400 when absent.

- [ ] **Step 1: Write the failing tests**
  Update `tests/admin-navigation.test.ts` to expect nine items with no Events. Update `tests/admin-theme.test.ts` to remove the deleted page path. Update `tests/admin-events-fixed.test.ts` to read `app/admin/registrations/page.tsx`, assert the old page file is absent, assert canonical registration controls exist, and assert narrowed action/PATCH bodies.

- [ ] **Step 2: Run tests to verify they fail**
  Run: `npx tsx --test tests/admin-events-fixed.test.ts tests/admin-navigation.test.ts tests/admin-shell.test.ts tests/admin-theme.test.ts`
  Expected: FAIL on deleted page, sidebar count, and registrations-page assertions.

- [ ] **Step 3: Implement the minimal change**
  Delete `app/admin/events/page.tsx`. Remove the Events item from `lib/admin-navigation.ts`. Add a canonical registration-controls card to `app/admin/registrations/page.tsx` using `updateEventAction`. Narrow `updateEventAction` to `id` + `registrationOpen` and revalidate `/admin/registrations`. Narrow API PATCH to `registrationOpen` with a 400 guard.

- [ ] **Step 4: Run verification**
  Run: `npx tsx --test tests/admin-events-fixed.test.ts tests/admin-navigation.test.ts tests/admin-shell.test.ts tests/admin-theme.test.ts && npm run lint && npx tsc --noEmit && npm run build`
  Expected: all commands pass.

- [ ] **Step 5: Self-review**
  Confirm public pages, auth, seed data, create/delete 405 behavior, and control-room behavior are untouched.

### Task 2: Integration verification

**Files:** none.

- [ ] **Step 1: Run full verification**
  Run focused tests, `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `npm test`. Record exact outputs. Record that browser smoke was skipped because the user is manually testing.
