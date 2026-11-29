# Digital Arena — Product Specification

**Document Type:** Functional Product Specification  
**Project:** College Technical Event Management & Digital Competition Platform  
**Scope:** Public Event Portal, Player Platform, Digital Arenas and Admin Control Panel

---

## 1. Project Overview

Digital Arena is a web-based platform designed to manage college technical events before, during and after the event day.

The platform has two primary purposes:

1. Serve as the official event website where students can explore competitions, create accounts and register.
2. Transform into a digital competition environment on event day, where registered participants can enter sessions, participate in challenges and receive results.

An administrative control panel will allow organizers to manage the complete event lifecycle, including players, registrations, teams, challenges, live sessions, scoring and results.

The platform will support six competitions, of which four will have dedicated digital competition interfaces.

## 2. Event Scope

### 2.1 Digital competitions

| Event | Participation | Duration | Competition mode |
|---|---|---:|---|
| Code Rush | Individual | 30 minutes | Online coding competition |
| Bug Hunt | Individual | 30 minutes | Online debugging competition |
| Tech Quiz Arena | Individual | 30 minutes | Online MCQ competition |
| Keyboard Ninjas | Individual | 30 minutes | Online typing competition |

### 2.2 Offline competitions

| Event | Participation | Duration | Competition mode |
|---|---|---:|---|
| UI Battle | Individual | 30 minutes | Offline design and evaluation |
| Lackathon | Individual or team (2–4 members) | 1-day preparation + 30-minute presentation | Offline development and evaluation |

UI Battle and Lackathon will appear on the public event website and support registration and announcements. Their actual competition, submissions and judging will take place outside the Digital Arena.

Digital Escape Room has been removed from the project scope.

---

## 3. Platform Environments

The platform consists of three main environments.

### 3.1 Public Event Website

The website is available before the event.

Features:
- Event landing page.
- Event information and descriptions.
- Individual event detail pages.
- Participation type and duration.
- Rules and instructions.
- Registration availability.
- Event schedule and announcements.
- Player registration and login.
- Published results and leaderboards.

### 3.2 Player Platform

Authenticated students receive a personal dashboard.

Features:
- Player profile.
- Registered events.
- Event registration and cancellation.
- Team creation and invitations.
- Upcoming event information.
- Session pass entry.
- Waiting rooms.
- Digital competition interfaces.
- Submission history.
- Published results.
- Announcements.

### 3.3 Admin Control Panel

The administrative interface provides complete control over the platform.

Only administrators can create and configure events, manage records and control competition sessions.

Multiple admin accounts are supported. All administrators have the same administrative permissions.

---

## 4. Authentication and Player Accounts

### 4.1 Authentication system

Use Better Auth for authentication and session management.

Authentication method:
- Personal email and password.
- Mandatory email verification.
- Persistent player accounts.
- Secure authenticated sessions.

### 4.2 Player registration form

All required information is collected in one account registration form.

| Field | Description |
|---|---|
| Full Name | Student's actual name |
| Player Name | Public competition identity |
| Year | FY / SY / TY |
| Roll Number | Unique college roll number |
| Email | Personal email address |
| Password | Account password |

### 4.3 Registration flow

1. Student opens the registration page.
2. Student completes the account registration form.
3. The system checks roll number uniqueness.
4. Student submits the form.
5. Verification email is sent.
6. Student verifies the email.
7. Student accesses the player dashboard.
8. Student can register for available events.

A roll number can belong to only one player account.

### 4.4 Account rules

- One account can register for multiple events.
- Student information is stored once and reused across registrations.
- A player cannot register twice for the same event.
- Email verification is required before normal event participation.
- Player account details can be updated through the appropriate account settings.

---

## 5. Event Registration

### 5.1 Registration behaviour

Event registration is automatic.

When a player selects Register:
- The system creates the registration immediately.
- The event appears on the player's dashboard.
- No admin approval is required.
- Duplicate registration is prevented.

Registration remains open until an administrator closes it.

There is no automatic participant limit.

### 5.2 Cancellation

Students can cancel their own event registrations while registration is open.

After registration closes, only an administrator can make registration changes.

### 5.3 Event management rules

Each event has:
- Registration status.
- Event description.
- Participation type.
- Event duration.
- Rules and instructions.
- Scheduled date and time.
- Competition mode.
- Registration list.

---

## 6. Team Management

Team management applies to Lackathon because Digital Escape Room has been removed.

### Team creation

- An authenticated student creates a team.
- The creator becomes the team leader.
- The team leader chooses a team name.
- The leader invites other registered players.
- Invited players can accept or reject invitations.

### Team rules

- Team size: 2–4 members.
- Team registration can happen before all members have joined.
- The leader can invite additional members while registration remains open.
- Members can be removed and replaced before registration closes.
- Team membership is locked after registration closes.
- The team must satisfy the minimum and maximum membership requirements before the competition.
- A player can join different teams for different events.

Team management is handled through the platform, while Lackathon itself remains an offline competition.

---

## 7. On-the-Spot Registration

The platform must support students who arrive on event day without having completed normal event registration.

### Existing account

Admin can:
- Find an existing player.
- Add the player to an event.
- Add the player directly to a digital session.

### New player

Admin can:
- Create a player record/account.
- Enter the student's required details.
- Check for an existing roll number.
- Verify the student's college identity.
- Add the player to the event or session.

### Walk-in verification

Walk-in participants can receive immediate admin-authorized entry without completing email verification first.

Their account remains marked as email-unverified until normal verification is completed later.

The walk-in flow must not permit duplicate player accounts for the same roll number.

---

## 8. Digital Session Management

This is the central mechanism connecting the four digital competition environments.

### 8.1 Session creation

An administrator selects an event and creates a session.

Each session has:
- Event reference.
- Unique session identifier.
- Unique session pass.
- Configured duration.
- Participant list.
- Session status.
- Created timestamp.

Creating a session does not start the competition.

### 8.2 Session entry

1. Admin creates the session.
2. The system generates a shared session pass.
3. Admin shares the pass with eligible participants.
4. Players log in to their accounts.
5. Players enter the session pass.
6. The system checks registration or admin-authorized entry.
7. Eligible players join the waiting room.

### 8.3 Session waiting room

The waiting room displays:
- Event name.
- Session information.
- Participant list.
- Team information where applicable.
- Player readiness indicators.
- Session status.
- Relevant announcements.

Entering the waiting room is treated as checking in.

### 8.4 Session lifecycle

The supported session lifecycle is:

**Created → Waiting → Live → Paused → Live → Ended**

Not every session needs to pass through Paused.

A session starts only when the administrator explicitly starts it.

### 8.5 Multiple sessions

- An event can have multiple sessions.
- Each session has its own pass and participant list.
- Each session maintains independent timing and results.
- Only one session for a particular event can run at a time.

---

## 9. Live Admin Control

During a running session, the administrator has access to the following controls.

| Action | Behaviour |
|---|---|
| Start | Starts the competition for eligible participants |
| Pause | Freezes official timer and disables player interaction |
| Resume | Resumes the competition |
| Increase Time | Extends the remaining session time |
| Stop | Ends the session after confirmation |
| Announcements | Publishes updates to players |
| Monitor | Displays participant activity and progress |

### Pause behaviour

When a session is paused:
- Official timer freezes.
- Players cannot interact with the challenge.
- Submission actions are suspended.
- The arena displays a paused state.
- Player progress is preserved.

### Stop behaviour

Stopping a session requires confirmation.

The confirmation screen displays:
- Active participants.
- Completed participants.
- Pending submissions.
- Consequences of terminating the session.

After confirmation:
- The session ends.
- New submissions are rejected.
- Existing work and submissions are preserved.
- Results can be processed and reviewed.

The official session timer is controlled by the server, not individual browser clocks.

---

# 10. Code Rush

**Competition type:** Individual programming competition  
**Duration:** 30 minutes

### 10.1 Player interface

The Code Rush arena contains:

- Problem list.
- Challenge descriptions.
- Difficulty indicators.
- Problem statements.
- Input/output examples.
- Constraints.
- Programming language selector.
- Built-in code editor.
- Run button.
- Submit button.
- Execution output.
- Submission history.
- Challenge progress.
- Session countdown timer.

### 10.2 Player workflow

1. Player enters the Code Rush session.
2. Player waits in the waiting room.
3. Admin starts the session.
4. All configured problems become available.
5. Player selects a problem.
6. Player writes code in the editor.
7. Player uses Run to test the solution.
8. Player uses Submit when ready.
9. The system executes hidden test cases.
10. The system calculates points and updates progress.
11. Player can attempt another problem or retry a solution.
12. Session ends and submissions are finalized.

Players can attempt problems in any order.

### 10.3 Run and Submit

**Run**
- Executes code against visible sample inputs.
- Can be used repeatedly.
- Does not affect scoring.
- Does not count as a failed submission.

**Submit**
- Executes code against hidden test cases.
- Evaluates correctness.
- Calculates earned points.
- Applies penalties for incorrect submissions.
- Records submission timestamp and elapsed time.

### 10.4 Evaluation

- Full test-case success earns full available challenge points.
- Partial success earns partial points.
- Failed submissions lose points.
- Compilation and runtime failures count as failed submissions.
- Unlimited submission attempts are permitted.
- Actual time taken is recorded and considered in results.

### 10.5 Admin preparation

Admin can:
- Create coding problems manually.
- Bulk-import coding problems.
- Add descriptions and constraints.
- Configure sample inputs and outputs.
- Add hidden test cases.
- Set challenge point values.
- Choose supported programming languages.
- Prepare the session.

---

# 11. Bug Hunt

**Competition type:** Individual debugging competition  
**Duration:** 30 minutes

### 11.1 Player interface

Bug Hunt uses the same underlying code editor and execution system as Code Rush.

The interface contains:
- Independent debugging challenges.
- Buggy source programs.
- Problem description.
- Expected behaviour.
- Sample inputs and outputs.
- Programming language selector.
- Code editor.
- Run and Submit buttons.
- Execution results.
- Submission history.
- Session timer.

### 11.2 Challenge structure

Every challenge contains a separate buggy program.

The platform supports:
- Syntax errors.
- Logical errors.
- Runtime errors.
- Conditional errors.
- Loop errors.
- Calculation errors.
- Edge-case errors.

### 11.3 Player workflow

1. Player enters the session.
2. Admin starts Bug Hunt.
3. Multiple independent debugging challenges become available.
4. Player chooses a buggy program.
5. Player examines and modifies the code.
6. Player runs it against visible sample tests.
7. Player submits the fix.
8. The system evaluates against hidden test cases.
9. The system calculates points and penalties.
10. Player can continue to other challenges or retry.
11. Session ends and submissions are finalized.

### 11.4 Evaluation feedback

Players see:
- Compilation status.
- Number of passed tests.
- Number of failed tests.
- Execution status.
- Score earned or deducted.

Hidden test inputs and expected outputs remain concealed.

### 11.5 Admin preparation

Admin can:
- Create debugging challenges.
- Bulk-import challenges.
- Add intentionally buggy programs.
- Define expected behaviour.
- Add sample test cases.
- Add hidden test cases.
- Configure supported programming languages separately from Code Rush.
- Assign challenge points.

---

# 12. Code Editor and Execution Engine

### 12.1 Selected tools

| Component | Selected technology |
|---|---|
| Browser code editor | Monaco Editor |
| Code execution and judging | Judge0 Community Edition |
| Execution deployment | Self-hosted Judge0 CE |

Monaco Editor provides the coding interface. Judge0 executes submitted source code in an isolated execution environment.

### 12.2 Execution workflow

**Player editor → Application server → Judge0 execution → Test evaluation → Score calculation → Player result**

The application server manages submission records and scoring.

### 12.3 Execution rules

- Run executions use visible sample tests.
- Submit executions use hidden test cases.
- Hidden tests must not be exposed through the player interface.
- Execution is sandboxed.
- System-level CPU, execution-time and memory safeguards prevent resource abuse.
- Supported programming languages are selected by the administrator.
- Bug Hunt and Code Rush can have different language configurations.

---

# 13. Common Scoring System

Code Rush and Bug Hunt use the same scoring mechanism.

Each challenge has an assigned point value.

### Scoring behaviour

| Submission outcome | Behaviour |
|---|---|
| All hidden tests pass | Full challenge points |
| Some tests pass | Partial points |
| Incorrect submission | Point deduction |
| Compilation/runtime failure | Point deduction |
| Correct solution | Applicable challenge points awarded |

Failed submissions incur an additional configured penalty alongside partial scoring where applicable.

The exact deduction and partial-credit calculation are configurable through event scoring settings.

Unlimited attempts do not mean penalty-free attempts.

### Time evaluation

The platform records:
- Official session start time.
- Submission timestamp.
- Time taken per challenge.
- Total participation time.
- Completion time.

Time is included when evaluating performance and rankings.

Mistakes do not artificially add extra seconds to the clock. Time naturally passes while the player debugs and retries.

Each event can configure its own scoring approach.

---

# 14. Tech Quiz Arena

**Competition type:** Individual technical MCQ competition  
**Duration:** 30 minutes

### 14.1 Player interface

The interface contains:
- Complete question list.
- Multiple-choice answers.
- Overall session timer.
- Answer selection controls.
- Question navigation.
- Answered/unanswered indicators.
- Final submission control.

### 14.2 Supported question types

Only multiple-choice questions are supported.

### 14.3 Player workflow

1. Player enters the quiz session.
2. Player joins the waiting room.
3. Admin starts the session.
4. All quiz questions become available.
5. Player answers questions in any order.
6. Selected answers are saved.
7. Player can change answers before final submission.
8. Player submits all answers together.
9. The system automatically evaluates the answer sheet.
10. Results are prepared for admin review.

Answers are not submitted individually or one round at a time.

If the session expires or is stopped before final submission, the saved answers are finalized according to the session-ending rules.

### 14.4 Admin preparation

Admin can:
- Create MCQ questions.
- Bulk-import questions.
- Add answer options.
- Define the correct answer.
- Assign points.
- Configure session duration.
- Prepare the question set.

---

# 15. Keyboard Ninjas

**Competition type:** Individual typing competition  
**Duration:** 30 minutes

### 15.1 Player interface

The interface includes:
- Typing passage.
- Text input area.
- Overall session timer.
- Current passage progress.
- Typing speed.
- Accuracy.
- Error count.
- Completed passage information.

### 15.2 Player workflow

1. Player enters the session.
2. Player waits for the admin to start.
3. The first passage appears.
4. Player begins typing.
5. The system tracks typed characters, mistakes and timing.
6. Player progresses through the passages.
7. Subsequent passages become available.
8. The system calculates typing performance.
9. The session ends and results are finalized.

### 15.3 Passage rules

- All participants receive the same passages.
- Passages appear in the same order.
- Multiple passages are used during the competition.
- Players can continue typing without correcting every mistake.
- Errors are tracked and affect accuracy and scoring.

### 15.4 Evaluation

The system calculates:
- Words per minute (WPM).
- Typing accuracy.
- Total errors.
- Completion time.
- Passage progress.

Speed and accuracy both contribute to the final score.

### 15.5 Admin preparation

Admin can:
- Create typing passages.
- Bulk-import passages.
- Configure the passage sequence.
- Configure session duration.
- Configure event scoring.

---

# 16. Anti-Cheating and Arena Exit

The platform includes browser-level monitoring and an incident escalation mechanism.

### 16.1 Activity monitoring

The arena monitors:
- Browser tab visibility.
- Browser focus changes.
- Fullscreen exit.
- Suspicious interruptions.

A normal website cannot completely block operating-system-level application switching. Stronger device restrictions require managed college computers and kiosk-mode software.

### 16.2 Escalating warnings

| Incident | Action |
|---|---|
| First interruption | Warning |
| Second interruption | Final warning |
| Third interruption | Automatic submission and session termination |

### 16.3 Fifteen-second grace period

When a participant leaves the active arena view:

1. The incident is recorded.
2. Arena interaction is suspended.
3. Official session timer continues.
4. A 15-second grace period is applied.
5. If the player returns within the grace period, a warning and confirmation are shown.
6. If the player remains away beyond 15 seconds, their work is automatically submitted and participation is terminated.

### 16.4 Voluntary exit

Players cannot leave a live session through an ordinary navigation action.

To leave voluntarily:
- Player selects Leave Arena.
- A warning explains the submission consequences.
- Player must type `EXIT`.
- Their current work is saved and submitted.
- Their participation ends after confirmation.

Simply switching tabs does not immediately terminate participation.

---

# 17. Saving and Network Recovery

The platform should protect player work against accidental refreshes and connection interruptions.

Requirements:
- Automatically save player progress.
- Preserve unsent work where possible.
- Restore the player to the same session after reconnection.
- Preserve existing submissions and results.
- Synchronize session status with the server.
- Do not reset the official timer on browser refresh.
- Prevent duplicate submissions caused by repeated network requests.

A network disconnection is not automatically classified as a cheating incident.

---

# 18. UI Battle and Lackathon — Offline Event Management

These competitions do not use the Digital Arena competition interface.

The public platform still provides:
- Event descriptions.
- Rules and instructions.
- Player registration.
- Team registration for Lackathon.
- Event announcements.
- Schedule information.

Actual competition activity and judging take place offline.

### UI Battle

- Individual registration.
- Design brief delivered by organizers.
- Participants use their preferred design tools.
- Competition duration: 30 minutes.
- Manual evaluation outside the Digital Arena.

### Lackathon

- Individual or team registration.
- Teams of 2–4 members.
- Problem statement released one day before.
- Participants prepare their solutions during the preparation period.
- Participants present their solutions on event day.
- Presentation duration: 30 minutes.
- Manual evaluation outside the Digital Arena.

No online design workspace, project submission engine or automated judging module is required for these two events.

---

# 19. Player Dashboard

The dashboard is the main entry point after login.

### Dashboard sections

**Player profile**
- Player name.
- Full name.
- Year.
- Roll number.
- Account details.

**My events**
- Registered events.
- Upcoming events.
- Registration status.
- Event instructions.
- Event schedule.

**My teams**
- Created teams.
- Team memberships.
- Pending invitations.
- Team member information.
- Team registration status.

**Active competition**
- Event name.
- Session information.
- Session pass entry.
- Waiting room entry.
- Competition access when authorized.

**History and results**
- Completed events.
- Previous sessions.
- Submission history.
- Scores.
- Published rankings.

**Announcements**
- General notices.
- Event-specific notices.

---

# 20. Admin Control Panel

There will be one administrative permission level shared by multiple admin accounts.

### 20.1 Admin dashboard

Displays:
- Total players.
- Total event registrations.
- Registrations by event.
- Active and upcoming sessions.
- Completed sessions.
- Recent submissions.
- Recent administrative activity.

### 20.2 Player management — CRUD

Admins can:
- Create player records/accounts.
- View player details.
- Update student information.
- Delete or deactivate player records.
- Search by name, player name or roll number.
- Identify unverified walk-in accounts.

Passwords must never be visible to administrators.

### 20.3 Event management — CRUD

Admins can:
- Create events using predefined event templates.
- View event details.
- Update event information.
- Open or close registrations.
- Delete events when appropriate.
- Configure schedules and instructions.

### 20.4 Registration management — CRUD

Admins can:
- View registrations.
- Search registrations.
- Add students to events.
- Update registration information.
- Cancel registrations.
- Handle walk-in participants.
- Review registered players by event.

### 20.5 Team management

Admins can:
- View all teams.
- View team leaders and members.
- Review team registration status.
- Add or remove players.
- Resolve duplicate or incorrect membership records.

### 20.6 Challenge management

Admins can:
- Create challenges manually.
- Bulk-import challenges.
- Edit challenge content.
- Delete challenges.
- Manage sample and hidden test cases.
- Configure challenge points.
- Configure supported languages where applicable.

### 20.7 Session management

Admins can:
- Create sessions.
- Generate session passes.
- View waiting rooms.
- Monitor participant activity.
- Start, pause and resume sessions.
- Extend time.
- Stop sessions.
- Review completed sessions.

### 20.8 Scoring and results

Admins can:
- Configure scoring for each event.
- Review automatic evaluation results.
- Review submission records.
- Enter manual scores where applicable.
- Add remarks.
- Review rankings.
- Publish results.

Results must not become public automatically.

### 20.9 Announcements

Admins can publish:
- Global announcements.
- Event-specific announcements.

Announcements are displayed on relevant player dashboards and event pages.

---

# 21. Leaderboards and Results

### Leaderboards

Live leaderboard visibility is configurable separately for each event.

Players are identified publicly using their player names rather than their full student names.

### Results publication

The system must support:
- Automatic score calculation.
- Admin result review.
- Manual corrections where authorized.
- Final result approval.
- Explicit result publication.

### Player results

Published results may display:
- Player name.
- Final score.
- Rank.
- Time taken.
- Submission status.
- Relevant judge remarks.

---

# 22. Platform Rules and Operational Requirements

1. Every student should use one player identity across all events.
2. An event registration must not require repeated entry of student details.
3. Only administrators can create and control events.
4. Only eligible or admin-authorized participants can enter digital sessions.
5. Session creation must never start a competition automatically.
6. The server is authoritative for session timing and status.
7. Player progress must be saved automatically where supported.
8. Hidden coding test cases must never be exposed to players.
9. Failed code submissions must affect scoring.
10. Actual time taken must be recorded.
11. Results must be reviewed before publication.
12. Admin operations affecting sessions and scores must be recorded.
13. The platform must not expose private student information on public leaderboards.
14. The user interface should remain focused on event participation, without chat or social-networking features.

---

## 23. Final Project Scope

### Included

- Public event website.
- Better Auth-based player accounts.
- Email verification.
- Student profiles.
- Event registration.
- Team management for Lackathon.
- Walk-in registration.
- Admin CRUD functionality.
- Session creation and session passes.
- Waiting rooms.
- Live session controls.
- Code Rush.
- Bug Hunt.
- Monaco Editor.
- Self-hosted Judge0 CE.
- Tech Quiz Arena.
- Keyboard Ninjas.
- Automatic scoring.
- Time tracking.
- Anti-cheating monitoring.
- Progress saving and reconnection.
- Leaderboards.
- Result review and publication.
- Announcements.

### Excluded

- Digital Escape Room.
- Online UI Battle design environment.
- Online Lackathon development environment.
- Player messaging and chat.
- Separate judge and host accounts.
- Complex custom event builder.
- Native desktop application requirement.
- Complete operating-system lockdown through the website alone.

---

## 24. Product Objective

The goal is to build one centralized event platform that minimizes manual organizer workload while providing students with a simple registration and competition experience.

The public website manages discovery and registration. The player dashboard manages participation. The Digital Arena handles four live competitions. The admin control panel manages the entire operation from preparation through final result publication.
