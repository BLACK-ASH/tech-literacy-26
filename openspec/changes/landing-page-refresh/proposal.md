# Proposal

## Why

The first landing-page implementation is structurally complete but visually unacceptable. The homepage still uses a featured subset followed by a repeated card grid, and all six event detail pages render one generic template with different names and colours. Structural tests and a successful build did not catch this. The user requires a substantial visual redesign with six authored event worlds and six individually designed detail experiences.

## What Changes

- Replace the homepage featured section and event grid with six sequential, approximately full-viewport sections for Code Rush, Bug Hunt, Tech Quiz Arena, Keyboard Ninjas, UI Battle, and Lackathon.
- Give each event section bespoke CSS/SVG artwork, editorial composition, event-specific accent, and its own GSAP ScrollTrigger choreography.
- Redesign the hero and introduction to remove the previous generic rings, blobs, pills, and repeated card treatment.
- Replace the single event detail template with six authored detail experiences that share only tokens, primitives, motion utilities, and data loading.
- Keep event facts, registration state, rules, instructions, and announcements database-driven.
- Preserve all existing `/events/<slug>` URLs, authentication, dashboard, admin, and Digital Arena functionality; remove the About and Contact pages and their navigation links.
- Redesign `/events` as an editorial program index using the existing event artwork and accents instead of a generic card grid.
- Verify rendered pages visually at desktop and mobile sizes and check reduced motion, overflow, and animation cleanup.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `public-website`: adds observable requirements for six immersive homepage event sections, six distinct event detail designs, authored CSS/SVG artwork, purposeful GSAP motion, and visual verification.

## Impact

- Files: `app/page.tsx`, `app/events/[slug]/page.tsx`, `app/globals.css`, new `components/public/home-sections/`, `components/public/event-art/`, `components/event-details/`, shared visual metadata and motion utilities, tests, and documentation.
- Dependencies: no new dependency is expected; GSAP is already installed.
- Data: no schema change. Existing published Prisma `Event` records remain the factual source.
- Compatibility: public navigation, registration, auth, dashboard, admin, and Arena routes remain available.
