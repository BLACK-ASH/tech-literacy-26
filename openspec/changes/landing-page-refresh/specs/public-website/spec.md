# Spec Delta

## ADDED Requirements

### Requirement: Complete homepage composition
The public homepage SHALL present, in order, a fullscreen hero, festival introduction, featured event storytelling, an all-events grid, a vertical schedule timeline, a final call to action, and a footer.

#### Scenario: Visitor opens the homepage
- **WHEN** a visitor opens `/`
- **THEN** the page contains all seven sections in the required order.

### Requirement: Confirmed event representation
The homepage SHALL display all six confirmed TECH LITERACY DAY events from published database-backed records, each with a working link to its detail page.

#### Scenario: Published event catalogue is present
- **WHEN** the homepage loads with the seeded event data
- **THEN** Code Rush, Bug Hunt, Tech Quiz Arena, Keyboard Ninjas, UI Battle, and Hackathon — Lackathon are shown and every event card links to `/events/<slug>`.

#### Scenario: Event record is unpublished
- **WHEN** an event record is not published
- **THEN** it is not shown in the homepage all-events grid.

### Requirement: Animated full-screen navigation
The public site SHALL provide a minimal navbar and an animated full-screen overlay with working links to Home, Events, Schedule, About, Results, Contact, and the available authentication destination.

#### Scenario: Visitor opens the navigation overlay
- **WHEN** a visitor activates the menu control
- **THEN** a full-screen overlay opens with links to Home, Events, Schedule, About, Results, Contact, and Login or Dashboard.

#### Scenario: Visitor follows an overlay link
- **WHEN** a visitor selects any overlay link
- **THEN** the browser navigates to the corresponding existing public or authenticated route.

### Requirement: Cinematic animated presentation
The homepage SHALL use GSAP-driven reveal and ScrollTrigger interactions for the hero, section entrances, visual object motion, and desktop pinned featured-event storytelling, while disabling non-essential motion for reduced-motion users.

#### Scenario: Desktop visitor scrolls the homepage
- **WHEN** a desktop visitor scrolls through the featured event section
- **THEN** the featured story is pinned and advances as the visitor scrolls.

#### Scenario: Reduced motion is preferred
- **WHEN** the operating system reports reduced motion
- **THEN** non-essential GSAP and CSS motion is disabled and all content remains readable.

#### Scenario: Small viewport visits the homepage
- **WHEN** the viewport is mobile-sized
- **THEN** the page avoids pinning and horizontal overflow and uses simplified motion.

### Requirement: About and Contact continuity
The public site SHALL retain the existing About and Contact routes and their navigation links.

#### Scenario: Visitor opens About or Contact
- **WHEN** a visitor selects About or Contact from the navigation
- **THEN** the corresponding public page loads successfully.
