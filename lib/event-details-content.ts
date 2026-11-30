export type EventDetailContentSection = {
  heading: string;
  paragraphs?: string[];
  steps?: string[];
  bullets?: string[];
};

const digitalArenaRules: EventDetailContentSection = {
  heading: "Digital arena rules",
  bullets: [
    "You join the prepared session with the shared pass and wait in the waiting room until the host starts it.",
    "The host controls the session flow, including start, pause, resume, extend and stop; the server timer remains authoritative.",
    "Your progress is saved automatically and reconnects restore your work; refreshing the page does not reset the timer.",
    "Leaving the arena requires a typed confirmation at the EXIT step.",
    "Tab or fullscreen interruptions escalate from a warning to a final warning, then to automatic submission or termination on the third interruption.",
    "A short grace period applies when you move away from the active window.",
    "Results are reviewed before publication.",
    "A live leaderboard may be available during the event; public rankings use player names.",
    "Published results may include score, rank, time, status and remarks.",
  ],
};

export const eventDetailsContent: Record<string, EventDetailContentSection[]> = {
  "code-rush": [
    {
      heading: "Overview",
      paragraphs: [
        "Code Rush is a timed programming competition in which participants solve coding problems using their programming knowledge, logical thinking and problem-solving skills.",
        "Participants write and test their solutions in the built-in code editor. The editor is based on Monaco Editor, and submitted code is run through a self-hosted Judge0 CE execution service.",
      ],
    },
    {
      heading: "How the competition works",
      steps: [
        "Join the prepared digital arena session with the shared pass.",
        "Read the problem statement and plan an approach.",
        "Write code in Monaco Editor and run it against the visible sample tests.",
        "Submit the solution so Judge0 CE evaluates it against the hidden tests.",
        "Revise and submit again if needed; attempts are unlimited, with any penalties announced for the event.",
      ],
    },
    {
      heading: "Editor and code execution",
      bullets: [
        "Sample tests are visible so players can check their solution before submitting.",
        "Hidden tests are used for the scored evaluation.",
        "Repeating Run on sample tests does not affect the score.",
        "Submit evaluates the solution against the hidden tests.",
      ],
    },
    {
      heading: "Scoring and time",
      paragraphs: [
        "Your final score depends on hidden-test results and any deductions configured for the session. Exact point values and penalties are announced for the event.",
        "The competition runs for 30 minutes on the arena's server timer.",
      ],
    },
    digitalArenaRules,
  ],
  "bug-hunt": [
    {
      heading: "Overview",
      paragraphs: [
        "Bug Hunt is a timed debugging competition built around independent debugging challenges. Each challenge presents a program with errors that players must identify and correct.",
        "Participants work in Monaco Editor and run their work through a self-hosted Judge0 CE execution service.",
      ],
    },
    {
      heading: "Challenge structure",
      bullets: [
        "Challenges contain syntax, logical, runtime, conditional, loop, calculation and edge-case errors.",
        "Visible sample cases help players check their fixes before scoring submissions.",
        "Each challenge is independent, so players can move between problems.",
      ],
    },
    {
      heading: "How the competition works",
      steps: [
        "Join the prepared digital arena session with the shared pass.",
        "Open a debugging challenge and inspect the provided code.",
        "Run the code against the visible sample cases.",
        "Fix the errors and Submit so the hidden cases are evaluated.",
        "Use the status and passed or failed counts to guide further attempts.",
      ],
    },
    {
      heading: "Editor and code execution",
      bullets: [
        "Run checks the visible cases and does not affect the score.",
        "Submit checks the hidden cases used for scoring.",
        "The arena reports execution status and passed or failed counts.",
      ],
    },
    {
      heading: "Scoring and time",
      paragraphs: [
        "Challenges can award full or partial points under the scoring rules configured for the session. Deductions and attempt penalties are announced for the event; exact values are not fixed in the brief.",
        "Time taken is recorded, and the competition runs for 30 minutes on the arena's server timer.",
      ],
    },
    digitalArenaRules,
  ],
  "tech-quiz-arena": [
    {
      heading: "Overview",
      paragraphs: [
        "Tech Quiz Arena tests technical knowledge and trivia under time pressure. Multiple-choice questions (MCQs) only are used.",
        "All questions are displayed together in one arena view with one overall session timer.",
      ],
    },
    {
      heading: "Question format",
      bullets: [
        "Every question has options and one correct answer.",
        "You can move between questions and change answers before finishing.",
        "Question points are configured for the event and announced before the session.",
      ],
    },
    {
      heading: "How the competition works",
      steps: [
        "Join the prepared digital arena session with the shared pass.",
        "Read the full question set and manage time across all questions.",
        "Move between questions and revise answers as needed.",
        "Submit the completed answer sheet once, at the end of the attempt.",
      ],
    },
    {
      heading: "Scoring and results",
      paragraphs: [
        "Your submitted answer sheet is evaluated automatically against the correct answers configured for the event.",
        "Results are reviewed before publication. Published results may show score, rank, time, status and remarks.",
      ],
    },
    digitalArenaRules,
  ],
  "keyboard-ninjas": [
    {
      heading: "Overview",
      paragraphs: [
        "Keyboard Ninjas measures typing speed and accuracy. Every participant receives the same passages in the same order, so the comparison is based on typing performance rather than easier or harder text.",
        "The passages are split into multiple shorter sections to keep the attempt manageable within the session.",
      ],
    },
    {
      heading: "How the competition works",
      steps: [
        "Join the prepared digital arena session with the shared pass.",
        "Type each passage in the given order.",
        "Continue through the remaining passages until time expires or the attempt is complete.",
        "Review the recorded metrics after the attempt.",
      ],
    },
    {
      heading: "Measurements",
      bullets: [
        "Words per minute (WPM) records typing speed.",
        "Accuracy records how closely the typed text matches the passage.",
        "Total errors and individual mistakes are recorded.",
        "Progress and elapsed time are shown during the attempt.",
        "The exact scoring formula is announced for the event and is not fixed in the brief.",
      ],
    },
    {
      heading: "Scoring and time",
      paragraphs: [
        "The competition runs for 30 minutes on the arena's server timer. Results are reviewed before publication.",
        "Passages, order, duration and scoring are configured for the session and announced with the event details.",
      ],
    },
    digitalArenaRules,
  ],
  "ui-battle": [
    {
      heading: "Overview",
      paragraphs: [
        "UI Battle is an individual offline competition and judging event focused on interface design, user experience and creativity. Participants receive a surprise design brief at the start of the event.",
        "Players may use their preferred design tools. The work is presented or submitted outside the arena and is manually evaluated by judges.",
      ],
    },
    {
      heading: "How the competition works",
      steps: [
        "Receive the surprise design brief at the start of the event.",
        "Design the interface using preferred design tools.",
        "Finish the work within 30 minutes.",
        "Present or submit the finished work outside the arena.",
        "Judges review the submission manually.",
      ],
    },
    {
      heading: "Submission and judging",
      bullets: [
        "There is no dedicated online workspace for this event.",
        "Use the website for registration and event announcements.",
        "Your work is evaluated outside the arena through manual judging.",
      ],
    },
    {
      heading: "What to prepare",
      paragraphs: [
        "Arrive ready to interpret a fresh brief and work quickly in the design tools you already know. The event brief does not fix a scoring formula; the judging criteria are announced for the event.",
      ],
    },
  ],
  lackathon: [
    {
      heading: "Overview",
      paragraphs: [
        "Lackathon is an offline innovation, development and problem-solving event. Individuals or teams of 2–4 can enter, with one day of preparation followed by a 30-minute presentation.",
        "The problem statement is released one day before the presentation, giving participants time to plan and build a response.",
      ],
    },
    {
      heading: "Team format",
      bullets: [
        "A team leader invites other registered players to join.",
        "Invited players can accept or reject the invitation.",
        "The leader can invite, remove or replace players while registration is open.",
        "Teams are locked when registration closes.",
        "A final team contains 2–4 members, and students may join different teams for different events.",
      ],
    },
    {
      heading: "What participants build",
      bullets: [
        "Teams can build a prototype, app, site, automation or another suitable response to the problem statement.",
        "Participants use their own development environment.",
        "AI tools are allowed, but their use must be explainable during the event.",
      ],
    },
    {
      heading: "Presentation and judging",
      steps: [
        "Receive the problem statement one day before the event.",
        "Prepare the solution independently or with your registered team.",
        "Present the work in the 30-minute presentation slot.",
        "Receive manual evaluation outside the digital arena.",
      ],
    },
    {
      heading: "Before you arrive",
      paragraphs: [
        "Use the website for registration, team invitations, announcements and the event schedule. The event brief does not fix a scoring formula; judging criteria are announced for the event.",
      ],
    },
  ],
};
