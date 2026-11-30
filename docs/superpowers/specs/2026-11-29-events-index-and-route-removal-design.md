# Events index redesign and route removal design

## Intent

The homepage and event detail pages now share a dark, editorial, accent-driven visual language, but `/events` still renders a plain generic card grid. The user chose the **program index** approach: make the events index feel like the same event while remaining a fast browseable list. The user also explicitly asked to completely remove About and Contact.

## Goals

- Give `/events` an editorial hero and six numbered program rows in the canonical event order.
- Reuse `lib/event-design.ts` accents and the six existing CSS/SVG art components; no generic cards, stock imagery, or new dependencies.
- Show database-backed name, category, description, duration, participation, mode, and detail link for each available published event.
- Remove `app/about/page.tsx`, `app/contact/page.tsx`, their navigation/footer links, E2E assertions, and documentation promises that they remain available.

## Non-goals

- No new stack, dependency, schema change, or invented event facts.
- No duplication of the homepage's pinned full-screen sections on the index.
- No changes to registration, auth, dashboard, admin, or Arena routes.

## Constraints

- Branch remains `feature/landing-page-refresh`; no merge, push, or publish.
- Event order stays Code Rush, Bug Hunt, Tech Quiz Arena, Keyboard Ninjas, UI Battle, Lackathon.
- Accents stay `#66E0FF`, `#FF6B8A`, `#FFC857`, `#4DE3C1`, `#FF7AC6`, `#8FB8FF`.
- The index lists published events only, matching the homepage. If an event is unavailable, omit its row; never invent a placeholder.
- About and Contact must return 404 after removal.
- Keep reduced-motion support and no horizontal overflow at 390px.

## Approaches

1. **Program index (chosen)** — editorial hero plus six accent rows with a small art crop and detail CTA. Reuses existing art/metadata, stays one predictable page, and matches the rest of the site without duplicating the homepage's pinning.
2. **Mini event worlds** — compact pinned versions of each homepage section. Rejected: heavy for an index and turns browsing into a second landing page.
3. **Accent card grid** — keep the card grid with accents/art. Rejected: still the generic treatment the user rejected.

## Design

`/events` opens with a near-fullscreen `events-index__hero`: oversized `EVENTS` title, `EVENT_DATE`, `TAGLINE`, and a one-line note that each event has its own detail page. Below, an ordered list of rows is rendered in canonical order for published events. Each row has a large number (`01`–`06`), a small event-art panel clipped to a portrait crop with its event accent, name, category, short database description, duration/participation/mode facts, and a `View Details` link. Rows use restrained CSS slide-in on load and stay visible under reduced motion.

About and Contact are deleted from the app and from navigation content. The OpenSpec proposal, spec, tasks, design docs, and plan are amended so they no longer promise those routes. E2E asserts the index visual structure and that `/about` and `/contact` are gone, while other public routes and functionality remain.

## Builder choices

- Keep the events page as a server component; visual motion uses CSS only because the index does not need GSAP choreography.
- Put index styles in a dedicated `styles/events-index.css` and import it in `app/layout.tsx`, matching the existing visual stylesheet pattern.
- Amend the existing `landing-page-refresh` OpenSpec change; no new change.
