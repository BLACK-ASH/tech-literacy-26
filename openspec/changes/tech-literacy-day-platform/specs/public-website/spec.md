# public-website

## Purpose
Public event website and published results for TECH LITERACY DAY.

## ADDED Requirements

### Requirement: Public event discovery
The system SHALL provide a public homepage, event list, individual event detail pages, schedule page, about page and contact page.

#### Scenario: Visitor views event details
- **WHEN** a visitor opens an event detail page
- **THEN** the page shows category, title, tagline, participation type, duration, digital/offline label, registration status and event information.

### Requirement: Registration entry points
The system SHALL display registration status and Register/Unregister actions based on player authentication and registration state.

#### Scenario: Registration closed
- **WHEN** registration is closed
- **THEN** the event page shows "Registration Closed" and no register action.

### Requirement: Published results
The system SHALL display published results on the public results page using player names only.

#### Scenario: Results not published
- **WHEN** results are pending review
- **THEN** they are not visible publicly.

### Requirement: Responsive and accessible motion
The system SHALL provide GSAP/CSS animated hero and sections on desktop, simplified motion on mobile, and respect reduced-motion preferences.

#### Scenario: Reduced motion
- **WHEN** the user prefers reduced motion
- **THEN** non-essential animations are disabled.