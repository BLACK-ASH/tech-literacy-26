# TECH LITERACY DAY — Confirmed Event Details

**Event date:** 2 December 2026  
**Document:** Confirmed event descriptions, formats and workflows

This document records the six events retained in the current TECH LITERACY DAY lineup. Digital Escape Room was discussed and subsequently removed from the event scope.

## Event lineup

| # | Event | Participation | Duration | Format |
|---|---|---|---|---|
| 1 | Code Rush | Individual | 30 minutes | Digital Arena |
| 2 | Bug Hunt | Individual | 30 minutes | Digital Arena |
| 3 | Tech Quiz Arena | Individual | 30 minutes | Digital Arena |
| 4 | Keyboard Ninjas | Individual | 30 minutes | Digital Arena |
| 5 | UI Battle | Individual | 30 minutes | Offline competition and judging |
| 6 | Hackathon — Lackathon | Individual or team of 2–4 | 1 day of preparation + 30-minute presentation | Offline competition and judging |

---

## 1. Code Rush

**Category:** Competitive Programming  
**Participation:** Individual (Solo)  
**Duration:** 30 minutes  
**Platform:** Digital Arena

### Description

Code Rush is a timed programming competition in which participants solve coding problems using their programming knowledge, logical thinking and problem-solving skills. Participants write and test code under time pressure. Solutions are evaluated automatically against test cases.

### How the competition works

1. The participant enters the Code Rush session using the session pass and waits in the waiting room.
2. The host starts the session. The official 30-minute timer begins for the session.
3. All configured problems become available. Participants can choose problems in any order.
4. Each problem provides a statement, constraints and visible sample inputs and outputs.
5. The participant selects a supported programming language and writes a solution in the built-in code editor.
6. The participant selects **Run** to execute the code against visible sample inputs. Running sample tests can be repeated and does not affect the score.
7. When ready, the participant selects **Submit**. The system evaluates the solution against hidden test cases.
8. The participant can continue to another problem or retry a solution while the session remains active.
9. When the session ends, submissions are finalized and the results are prepared for admin review.

### Editor and code execution

- **Editor:** Monaco Editor.
- **Execution and judging:** Self-hosted Judge0 Community Edition (Judge0 CE).
- Code is executed by the arena's server-side execution service; participants do not need to install a compiler or IDE.
- The administrator configures the supported programming languages for the session.
- Sample tests are visible to participants; hidden test cases are not exposed.

### Evaluation and time

- A solution that passes all hidden tests receives the full available challenge points.
- A partially correct solution can receive partial points based on passed tests.
- A failed submission loses points according to the configured penalty.
- Compilation and runtime failures count as failed submissions.
- Submission attempts are unlimited; there is no attempt quota. Failed submissions still incur the configured point loss.
- Actual time spent solving and retrying is naturally included in the session time. Time taken is recorded and considered in the result.
- The exact point values and failed-submission deductions are configured for the event; no fixed numerical formula has been selected yet.

### Admin preparation and operation

The administrator can create problems manually or bulk-import them, add problem descriptions and constraints, provide sample inputs and outputs, configure hidden test cases, select supported languages, set challenge points and configure scoring. During the session, the administrator can monitor activity and use the common session controls to start, pause, resume, extend or stop the session.

---

## 2. Bug Hunt

**Category:** Debugging and Programming  
**Participation:** Individual (Solo)  
**Duration:** 30 minutes  
**Platform:** Digital Arena

### Description

Bug Hunt is a practical debugging competition. Participants receive programs containing intentional errors and must inspect, correct and test the code so that it behaves as expected. The challenges test code reading, debugging, logical thinking and programming fundamentals.

### Challenge structure

- Each challenge is a separate, independent buggy program.
- Challenges can contain a mixture of syntax, logical, runtime, conditional, loop, calculation and edge-case errors.
- Each challenge describes the expected behaviour and provides visible sample inputs and outputs.
- Programming languages are configured separately for Bug Hunt; they do not have to match the languages enabled for Code Rush.

### How the competition works

1. The participant enters the Bug Hunt session using the session pass and waits in the waiting room.
2. The host starts the session and the official 30-minute timer begins.
3. Multiple independent debugging challenges become available.
4. The participant selects a challenge and examines its buggy source code.
5. The participant edits the code in the built-in editor to fix the problem.
6. The participant selects **Run** to test against visible sample cases. This can be repeated without affecting the score.
7. The participant selects **Submit** when ready. The system evaluates the fix against hidden test cases.
8. The participant can retry or move to another independent challenge while the session remains active.
9. At the end of the session, submissions are finalized and results are prepared for admin review.

### Editor and evaluation

Bug Hunt reuses the Code Rush editor and execution service:

- **Editor:** Monaco Editor.
- **Execution and judging:** Self-hosted Judge0 CE.
- **Run:** Executes the edited program against visible sample cases.
- **Submit:** Evaluates the program against hidden test cases.
- Participants see compilation/execution status and the number of passed and failed tests.
- Hidden test inputs and expected outputs remain concealed.
- Full success receives the available challenge points; partial success can receive partial points.
- Failed submissions, including compilation or runtime failures, incur configured point deductions.
- Submission attempts are unlimited, but failed submissions still lose points.
- Time taken is recorded and considered in the result.

### Admin preparation and operation

The administrator can create or bulk-import independent debugging challenges, add the intentionally buggy source code, define expected behaviour, configure sample and hidden test cases, select Bug Hunt programming languages, assign challenge points and configure scoring. The administrator can monitor the session and use the common session controls.

---

## 3. Tech Quiz Arena

**Category:** Technical Knowledge and Trivia  
**Participation:** Individual (Solo)  
**Duration:** 30 minutes  
**Platform:** Digital Arena

### Description

Tech Quiz Arena is an individual technical knowledge competition. Participants answer multiple-choice questions covering technology and computing topics. The competition focuses on knowledge, accuracy and completing the quiz within the overall time limit.

### Question format and presentation

- Multiple-choice questions (MCQs) only.
- All questions are displayed together in the quiz interface.
- One overall session timer applies; questions are not submitted one at a time or round by round.
- Participants can navigate between questions and change selected answers before final submission.

### How the competition works

1. The participant enters the Tech Quiz Arena session using the session pass and waits in the waiting room.
2. The host starts the session and the overall 30-minute timer begins.
3. All questions become available together.
4. The participant selects answers and can revisit questions before submitting.
5. The participant submits the complete answer sheet once, as a single submission.
6. The system automatically evaluates the submitted answers.
7. When the session ends, results are prepared for admin review and approval before publication.

### Admin preparation and operation

The administrator can create questions manually or bulk-import them, add answer options, define the correct answer, assign points and prepare the quiz session. During the competition, the administrator can monitor the session and use the common session controls. Results are reviewed before they are published.

---

## 4. Keyboard Ninjas

**Category:** Typing Speed and Accuracy  
**Participation:** Individual (Solo)  
**Duration:** 30 minutes  
**Platform:** Digital Arena

### Description

Keyboard Ninjas is a typing competition that measures how quickly and accurately participants can type provided passages. It tests typing speed, precision, concentration and consistency.

### Passage format

- Participants receive the same passages in the same order.
- The competition contains multiple shorter passages rather than one continuous passage.
- Participants can continue typing without correcting every mistake.
- Mistakes are recorded and affect accuracy and scoring.

### How the competition works

1. The participant enters the Keyboard Ninjas session using the session pass and waits in the waiting room.
2. The host starts the session and the official 30-minute timer begins.
3. The first typing passage appears with a text input area.
4. The participant types the passage. The system tracks typed characters, errors, speed and accuracy.
5. The participant progresses through the passages in the configured order.
6. The system records passage progress and overall performance until the session ends.
7. Results are calculated automatically and prepared for admin review.

### Evaluation

The system records and calculates:

- Words per minute (WPM).
- Typing accuracy.
- Total errors.
- Passage progress and completion.
- Time taken.

Both speed and accuracy contribute to the result. The exact scoring formula has not yet been specified.

### Admin preparation and operation

The administrator can create or bulk-import passages, arrange their order, configure the session duration and configure event scoring. All participants receive the same passage sequence.

---

## 5. UI Battle

**Category:** UI/UX Design and Creativity  
**Participation:** Individual (Solo)  
**Duration:** 30 minutes  
**Platform:** Offline competition; registration and announcements are supported by the website

### Description

UI Battle is a rapid interface-design competition. Participants receive a design brief and independently create an attractive, functional and user-friendly interface within the allotted time. The event tests creativity, design thinking, layout, usability and visual communication.

### How the competition works

1. Students register for UI Battle through the event website.
2. Organizers provide the surprise design brief at the start of the competition.
3. Participants work independently using their preferred design tools.
4. Participants have 30 minutes to complete their design.
5. Designs are presented or submitted to the organizers outside the Digital Arena.
6. Evaluation is conducted manually outside the platform.

### Event rules

- Individual participation.
- The brief is revealed at the start of the competition.
- Participants must create their design within the allotted time.
- Participants should not use a pre-made design specifically created for the announced challenge.
- Design tools and supporting assets may be used as permitted by the organizers.
- Work must be presented or handed in by the competition deadline.

### Platform involvement

The website provides event information, registration and announcements. There is no dedicated online design workspace, digital competition session or in-arena judging workflow for UI Battle.

---

## 6. Hackathon — Lackathon

**Category:** Innovation, Development and Problem Solving  
**Participation:** Individual or team of 2–4 members  
**Duration:** 1 day of preparation + 30-minute presentation  
**Platform:** Offline competition; registration and team management are supported by the website

### Description

Lackathon is a development and innovation competition in which participants receive a problem statement one day before the event. They use the preparation period to design and build a solution, then present and demonstrate their work on event day. The competition focuses on problem-solving, creativity, implementation and the ability to explain technical decisions.

### How the competition works

**Phase 1 — Problem release**

- Organizers release the problem statement one day before the event.
- Participants receive the requirements and competition guidelines.
- Participants may compete individually or in teams of 2–4 members.

**Phase 2 — Preparation and development**

- Participants work on their solutions during the preparation period.
- They can build a prototype, application, website, automation or another suitable technical solution.
- Participants use their own development environment and permitted tools.

**Phase 3 — Presentation and demonstration**

- Participants attend their assigned presentation slot on event day.
- Each participant or team has a 30-minute presentation slot.
- They explain the problem, proposed solution, implementation and important technical decisions.
- They demonstrate their working solution and answer questions from the evaluators.
- Judging and evaluation take place manually outside the Digital Arena.

### Team registration and management

- A student creates a team and becomes its leader.
- The leader invites other registered players through the website.
- Invited students accept or reject the invitations.
- Team registration can happen before all members have joined.
- The leader can invite, remove or replace members while registration is open.
- Team membership is locked when registration closes.
- The final team must contain 2–4 members before the competition.
- Students can belong to different teams for different events.

### Event rules

- The problem statement is released one day before the event.
- The solution must be developed for the announced challenge.
- Completed projects created before the challenge announcement should not be presented as the solution.
- Frameworks, libraries, APIs and development tools may be used.
- AI tools may be used, but participants must be able to explain their use and the resulting implementation.
- Participants must be ready to demonstrate their solution.
- Team members should contribute and be able to explain their respective roles.
- Presentation and manual evaluation take place outside the Digital Arena.

### Platform involvement

The website supports event information, individual or team registration, invitations, announcements and schedule information. Development, presentation, project demonstration and judging remain offline; no dedicated online hackathon workspace or in-arena judging workflow is required.

---

## Shared Digital Arena Rules

These rules apply to Code Rush, Bug Hunt, Tech Quiz Arena and Keyboard Ninjas.

### Session access and operation

- The administrator creates a session; creating it does not start the competition.
- A unique shared session pass is generated for each session.
- Eligible registered participants enter the pass and join the waiting room.
- The administrator explicitly starts the session.
- The administrator can pause, resume, increase the remaining time or stop the session.
- A pause freezes the official timer and suspends participant interaction.
- Stopping a session requires an admin confirmation step.
- The official timer is controlled by the server.

### Leaving and suspicious activity

- Players who voluntarily leave an active arena must use the exit flow and type `EXIT` to confirm. The current work is submitted before leaving.
- Tab switching or leaving fullscreen is treated as a suspicious interruption, not an immediate voluntary exit.
- The agreed escalation is a warning for the first incident, a final warning for the second and automatic submission plus termination on the third.
- A 15-second away-from-arena grace period applies. If the player does not return within that period, current work is automatically submitted and their participation in that session ends.
- A normal website can detect browser visibility and focus changes but cannot fully prevent operating-system-level application switching. Stronger lockdown requires managed lab computers and kiosk-mode controls.

### Saving and reconnection

- Player progress should be saved automatically where possible.
- Reconnecting should restore the participant to the same session and preserve saved work.
- Browser refresh must not reset the official session timer.
- Network disconnection is not automatically classified as cheating.

### Results

- Automatic results are reviewed by the administrator before publication.
- Live leaderboard visibility is configurable per event.
- Public rankings use player names rather than full student names.
- Published results can show score, rank, time taken, submission status and relevant judge remarks.

---

## Final Scope Summary

### Digital Arena events

1. Code Rush — built-in code editor, Run and Submit, hidden test evaluation.
2. Bug Hunt — independent buggy programs, code correction, Run and Submit, hidden test evaluation.
3. Tech Quiz Arena — MCQ-only quiz with one overall timer and one final answer-sheet submission.
4. Keyboard Ninjas — multiple common typing passages, with automatic speed and accuracy tracking.

### Offline events supported by the website

5. UI Battle — individual 30-minute design competition, manually evaluated outside the platform.
6. Hackathon — Lackathon — individual or team of 2–4, one-day preparation and a 30-minute presentation, manually evaluated outside the platform.

**Removed from scope:** Digital Escape Room.

**Not yet fixed:** Exact numerical scoring formulas, exact penalty values, exact event start times, venue details and the final question bank/challenge content. These should be decided by the organizers during event preparation.


