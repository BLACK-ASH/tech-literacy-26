# Spec Delta

## ADDED Requirements

### Requirement: Six immersive homepage event sections

The public homepage SHALL present six sequential, approximately full-viewport event sections in this order: Code Rush, Bug Hunt, Tech Quiz Arena, Keyboard Ninjas, UI Battle, and Lackathon.

#### Scenario: Visitor opens the homepage
- **WHEN** a visitor opens `/` with the seeded event catalogue
- **THEN** the six confirmed events appear as six distinct full-screen sections in the required order with working `/events/<slug>` detail links.

#### Scenario: Event record is unpublished
- **WHEN** an event record is not published
- **THEN** it is not shown in the homepage event sections.

### Requirement: Authored homepage event section content

Each homepage event section SHALL use a distinct composition, large event typography, a visible event number, a short grounded description, participation type, duration, mode, a detail CTA, and custom CSS/SVG artwork. The homepage SHALL NOT use a separate featured-event subset or an ordinary event card grid as the primary showcase.

#### Scenario: Visitor compares two event sections
- **WHEN** a visitor opens `/` and compares any two confirmed event sections
- **THEN** their composition, typography, artwork, accent, and scroll choreography differ while the shared dark-violet identity remains recognizable.

### Requirement: Distinct event detail experiences

Each confirmed event detail page SHALL use an individually designed visual experience with its own hero composition, typography treatment, accent colour, section arrangement, artwork, and motion details. The six confirmed detail pages SHALL NOT reuse one generic event layout.

#### Scenario: Visitor opens a confirmed event detail page
- **WHEN** a visitor opens `/events/<slug>` for any confirmed event
- **THEN** the page shows an event-specific composition and all operational facts from the database record: what the event is, who may participate, participation type, duration, mode, how it works, rules, instructions, registration state, and relevant announcements.

#### Scenario: Visitor compares two event detail pages
- **WHEN** a visitor opens any two confirmed event detail pages
- **THEN** their hero compositions, section arrangements, artwork, and typography treatments differ while the shared dark-violet identity remains recognizable.

### Requirement: Authored visual identity

The public experience SHALL use a consistent dark charcoal/electric-violet TLD identity with white typography, oversized geometric display type, and controlled event-specific accent colours. All event artwork SHALL be custom CSS/SVG compositions rather than generic stock or AI-generated illustrations, random decorative blobs, or repeated rounded cards.

#### Scenario: Visitor views the public experience
- **WHEN** a visitor moves from the homepage into an event detail page
- **THEN** the dark-violet identity remains consistent while the event-specific artwork and accent colour change recognizably.

### Requirement: Purposeful motion and responsive behaviour

The homepage and event detail pages SHALL use GSAP and ScrollTrigger for purposeful reveals, parallax, object motion, and scroll-driven storytelling. Each event section SHALL have its own choreography. On desktop, event sections SHALL occupy approximately one viewport; on mobile, pages SHALL use natural scrolling with simplified motion. Reduced-motion users SHALL see all content without non-essential motion, and all GSAP instances SHALL be cleaned up on unmount.

#### Scenario: Desktop visitor scrolls the homepage
- **WHEN** a desktop visitor scrolls through the event sections
- **THEN** each section's artwork and typography respond with a distinct scroll-driven animation.

#### Scenario: Mobile visitor opens the homepage
- **WHEN** a mobile-sized visitor opens `/`
- **THEN** sections stack naturally, no horizontal overflow occurs, and pinning is not used.

#### Scenario: Reduced motion is preferred
- **WHEN** the operating system reports reduced motion
- **THEN** non-essential GSAP and CSS motion is disabled and all content remains readable.

### Requirement: Functional continuity

The redesign SHALL preserve database-backed event content, working registration and unregistration actions, authentication, About and Contact routes, public navigation, dashboard, admin, and Digital Arena functionality.

#### Scenario: Registered visitor opens an event
- **WHEN** an authenticated registered visitor opens an event detail page
- **THEN** the page shows the existing unregistration action and all existing registration behaviour remains functional.

#### Scenario: Visitor follows public navigation
- **WHEN** a visitor selects Home, Events, Schedule, About, Results, Contact, or Login/Dashboard from navigation
- **THEN** the corresponding existing route loads successfully.
