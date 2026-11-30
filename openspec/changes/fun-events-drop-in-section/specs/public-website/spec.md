# Spec Delta

## Purpose

Defines the public landing-page invitation for the registration-free fun activity shown after the main events.

## ADDED Requirements

### Requirement: Registration-free fun activity section

The homepage SHALL include a `fun-events` section immediately after the six main event sections and before the schedule. The section SHALL state that a fun activity exists, that no registration is needed, that being present is enough, and that visitors are encouraged to take part. It SHALL NOT name CODEQUEST, which is a separate main event, or state event names, times, venues or formats.

#### Scenario: Visitor opens the homepage

- **WHEN** a visitor opens `/`
- **THEN** the `data-section="fun-events"` section appears between `event-lackathon` and `schedule` and shows the fun-activity headline, no-registration message, presence message, and participation invitation, with no CODEQUEST name

#### Scenario: No published events exist

- **WHEN** the database has no published events and a visitor opens `/`
- **THEN** the `fun-events` section is still rendered with the same four messages because it is code-backed and does not depend on event records

#### Scenario: No registration or detail-link implication

- **WHEN** the `fun-events` section is rendered
- **THEN** it contains no link to registration or an event detail page, no CODEQUEST name, and no invented event name, time or venue
