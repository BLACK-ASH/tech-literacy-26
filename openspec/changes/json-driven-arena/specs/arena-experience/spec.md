# Spec Delta

## Purpose

Event-specific arena routing and JSON-sourced playable content give each arena event its own experience while keeping scores, participant state, and browser hardening bounded and testable.

## ADDED Requirements

### Requirement: JSON-sourced arena content
The system SHALL provide one validated JSON content source for each of Code Rush, Bug Hunt, Tech Quiz Arena, and Keyboard Ninjas. The content SHALL carry deterministic test challenges, quiz questions, or typing passages, and code/quiz/bug-hunt items SHALL carry their marks. Seeding SHALL replace existing content for only those four events.

#### Scenario: Seeding an arena event
- **WHEN** the arena content seed runs for the four arena event slugs
- **THEN** existing challenge, quiz-question, and typing-passage rows for those events are replaced with the JSON content and no other event's content is changed

#### Scenario: Marks come from JSON
- **WHEN** a seeded quiz question or code challenge is read by the arena
- **THEN** its score value comes from the JSON content rather than an admin-authored form

### Requirement: Event-specific arena routing
The system SHALL route Code Rush and Bug Hunt sessions to `/arena/<id>`, Tech Quiz Arena sessions to `/quiz/<id>`, and Keyboard Ninjas sessions to `/typing/<id>` from both pass-code join and dashboard entry. An arena page opened with a mismatched event slug SHALL redirect to the route required by that event.

#### Scenario: Join a quiz session
- **WHEN** a player joins a Tech Quiz Arena session with a valid pass code
- **THEN** the player is sent to `/quiz/<sessionId>` and sees the quiz arena

#### Scenario: Wrong arena URL
- **WHEN** a player manually opens `/arena/<id>` for a Keyboard Ninjas session
- **THEN** the system redirects to `/typing/<id>`

### Requirement: Non-arena events are excluded
UI Battle and Lackathon SHALL NOT be creatable as arena sessions and SHALL NOT expose arena entry from join or dashboard. Their public event pages and registration behavior SHALL remain available.

#### Scenario: Admin creates a session
- **WHEN** an administrator submits a session for UI Battle or Lackathon
- **THEN** the request is rejected and no arena session is created

#### Scenario: Player looks for arena entry
- **WHEN** a player has an active UI Battle or Lackathon registration
- **THEN** neither join nor dashboard offers an arena entry for it

### Requirement: Admin authoring surface removed
The admin Challenges page and its sidebar destination SHALL be removed. Existing server actions and admin APIs MAY remain temporarily for compatibility, but no admin-facing authoring screen for challenges, quiz questions, typing passages, or scoring config SHALL be present.

#### Scenario: Admin navigation
- **WHEN** an administrator opens the admin console
- **THEN** no Challenges item appears in the sidebar and the deleted page is unreachable through admin navigation

### Requirement: Fullscreen on successful entry
The system SHALL request fullscreen only after a successful join or check-in, immediately before arena navigation, using a user-initiated action. If the browser denies fullscreen, entry SHALL still proceed. Failed pass-code attempts and unauthenticated attempts SHALL NOT request fullscreen.

#### Scenario: Successful arena entry
- **WHEN** a player joins with a valid pass code and enters the arena
- **THEN** the browser is asked to enter fullscreen and the player reaches the correct arena

#### Scenario: Fullscreen denied
- **WHEN** the browser rejects the fullscreen request
- **THEN** the player still enters the correct arena without an error blocking play

#### Scenario: Failed join
- **WHEN** a pass-code attempt fails or the player is not authenticated
- **THEN** no fullscreen request is made

### Requirement: Best-effort inspect deterrents
The live arena SHALL apply context-menu and common DevTools shortcut deterrents. These measures SHALL be best-effort only, SHALL NOT falsely terminate a player from window-size or timing heuristics, and SHALL NOT break keyboard navigation or accessibility.

#### Scenario: Live arena deterrents
- **WHEN** a player is in a live arena session
- **THEN** the context menu and common DevTools shortcuts are discouraged without automatic disqualification based on unreliable detection

#### Scenario: Non-live pages
- **WHEN** a player is on join, lobby, or ended-session screens
- **THEN** no live-arena deterrent handlers are applied

### Requirement: Scoring and content safety preserved
Existing scoring computation SHALL remain the source of final scores. Seeded settings SHALL use `partialCreditMode: "ratio"`, `penaltyPerFailure: 2`, `quizNegativeMarking: 0`, and `leaderboardVisible: true` for the four arena events. Typing SHALL keep WPM/accuracy scoring. Hidden tests and quiz correct options SHALL NOT be sent to the browser.

#### Scenario: Hidden test protection
- **WHEN** the arena loads a seeded code challenge
- **THEN** hidden test cases are absent from the browser payload

#### Scenario: Quiz answer protection
- **WHEN** the arena loads a seeded quiz
- **THEN** correct options are absent from the browser payload
