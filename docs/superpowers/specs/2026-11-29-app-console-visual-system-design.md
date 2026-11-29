# App Console Visual System Design

**Status:** Approved by the user on 2026-11-29. The user asked for the arena theme to match the landing pages, confirmed no arena animation is required, and expanded the scope to include the dashboard and admin screens.

## Context

The public redesign established a dark editorial identity: `#0D0B12` background, `#17131F` panels, violet `#7357FF`/`#A78BFA` accents, white oversized geometric type, mono uppercase eyebrows, hairline borders, and event-specific accents from `lib/event-design.ts`. The authenticated surfaces still use the old generic dashboard language: small bold headings, rounded `Card` components, compact rows, and plain buttons. The user considers them too basic and inconsistent.

## Goals / Non-Goals

**Goals:**

- Make `/join`, `/arena/<sessionId>`, `/quiz/<sessionId>`, `/typing/<sessionId>`, `/dashboard`, and `/admin/**` visibly part of the same product as `/` and `/events`.
- Reuse the existing palette, type scale, mono labels, hairline panels, and event accents.
- Preserve every workflow: auth, session join, timers, draft autosave, Monaco, run/submit, quiz autosave, typing scoring, incident/exit guards, registrations, teams, announcements, results, and admin mutations.
- Keep live screens calm: no GSAP, ScrollTrigger, entrance choreography, or decorative motion.
- Remain readable and operable at 390px with no horizontal page overflow.

**Non-Goals:**

- No schema changes, backend expansion, game-logic changes, new dependencies, or new animation.
- No changes to public page choreography as part of this design.
- No merge, push, or publish.

## Decisions

### 1. One shared authenticated stylesheet

Add `styles/app-stage.css` and import it in `app/layout.tsx`. It owns the app-shell backdrop, stage header, mono eyebrow, oversized title, hairline panel, stat chip, action row, list row, and dialog styling. It contains no animation. Existing Tailwind classes may remain where they only control layout, but the visual treatment comes from stage classes rather than repeated inline utility strings.

### 2. Event accents come from existing metadata

Arena pages resolve the event slug from the active session and apply `eventAccentStyle(getEventDesign(slug))` to the stage shell. This preserves the existing event accent assignments: Code Rush cyan, Bug Hunt pink, Tech Quiz Arena yellow, Keyboard Ninjas teal, UI Battle magenta, and Lackathon blue. Join and other non-event screens use the default violet brand accent.

### 3. Calm live screens

No animation is added to authenticated screens. Timers and heartbeat warnings keep their current behavior. Waiting, ended, error, warning, and exit states use the same static stage panels as live play. Reduced-motion users therefore receive the same readable layout as everyone else.

### 4. Preserve component responsibilities

`ArenaClient`, `QuizClient`, `TypingClient`, and `SessionGuard` keep all state, effects, handlers, API calls, and guard behavior. Their JSX wrappers and class names change. The Monaco editor remains inside a framed hairline panel; quiz options and typing input use stage-styled rows and controls. `Card` is no longer the primary visual container on these screens.

### 5. Dashboard as editorial console

`app/dashboard/page.tsx` becomes a large `PLAYER / DASHBOARD` title with mono email/section labels and hairline panels for profile, registrations, teams, invitations, announcements, and results. Registration rows use the event accent. Existing form components keep their props and behavior; only their surrounding wrappers adopt stage classes.

### 6. Admin coverage

The user expanded the request to admin. Every `/admin/**` page receives the same stage shell: oversized section title, mono eyebrow, hairline table/list panels, and compact action rows. Authorization, data fetching, forms, and mutations are unchanged.

### 7. Verification contract

Tests assert the stage classes, event-accent wiring, absence of decorative animation hooks, and preservation of functional controls. Browser checks at 1440px and 390px cover dashboard, admin, join, and a seeded arena session, with no console errors or horizontal overflow. Final validation repeats the full test/lint/build/E2E/OpenSpec suite.

## Risks / Trade-offs

- Styling many routes increases the diff; accepted because visual consistency is the requirement.
- Monaco is a third-party surface; it stays inside a framed panel rather than being restyled internally.
- Admin tables may need horizontal scrolling inside panels on mobile; page-level overflow remains forbidden.
- Because no animation is added, the arena will intentionally feel calmer than public pages.

## Migration Plan

Implement on `feature/landing-page-refresh` after the OpenSpec amendment and plan are recorded. Apply foundation styles first, then arena, dashboard, and admin, then review follow-ups and final validation. Do not merge or publish.
