export type ConfirmedEventSeed = {
  slug: string;
  name: string;
  category: string;
  mode: string;
  participationType: string;
  durationMinutes: number;
  prepDescription: string | null;
  description: string;
  rules: string;
  instructions: string;
  published: boolean;
};

export const CONFIRMED_EVENTS: ConfirmedEventSeed[] = [
  {
    slug: "code-rush",
    name: "Code Rush",
    category: "Competitive Programming",
    mode: "Digital Arena",
    participationType: "Individual",
    durationMinutes: 30,
    prepDescription: null,
    description:
      "A timed programming competition where participants solve coding problems using programming knowledge, logical thinking and problem-solving skills. Solutions are evaluated automatically against test cases.",
    rules:
      "Participants compete individually in a 30-minute session. Problems provide visible sample tests; hidden test cases are not exposed. Failed submissions incur the configured penalty and attempts are unlimited.",
    instructions:
      "Enter the session with the event pass, wait in the waiting room, solve problems in the built-in editor, use Run for sample tests and Submit for hidden test evaluation.",
    published: true,
  },
  {
    slug: "bug-hunt",
    name: "Bug Hunt",
    category: "Debugging and Programming",
    mode: "Digital Arena",
    participationType: "Individual",
    durationMinutes: 30,
    prepDescription: null,
    description:
      "A practical debugging competition where participants inspect, correct and test programs containing intentional errors. Challenges test code reading, debugging and programming fundamentals.",
    rules:
      "Participants compete individually in a 30-minute session. Each challenge has visible sample tests; hidden test cases are not exposed. Failed submissions incur the configured penalty.",
    instructions:
      "Enter the session with the event pass, choose a buggy program, fix it in the built-in editor, use Run for sample tests and Submit for hidden test evaluation.",
    published: true,
  },
  {
    slug: "tech-quiz-arena",
    name: "Tech Quiz Arena",
    category: "Technical Knowledge and Trivia",
    mode: "Digital Arena",
    participationType: "Individual",
    durationMinutes: 30,
    prepDescription: null,
    description:
      "An individual technical knowledge competition with multiple-choice questions covering technology and computing topics, focused on knowledge, accuracy and completion within the session timer.",
    rules:
      "Participants compete individually in a 30-minute session. All questions are visible together, answers can be changed before submission, and the answer sheet is submitted once.",
    instructions:
      "Enter the session with the event pass, select answers in the quiz interface and submit the complete answer sheet before the session ends.",
    published: true,
  },
  {
    slug: "keyboard-ninjas",
    name: "Keyboard Ninjas",
    category: "Typing Speed and Accuracy",
    mode: "Digital Arena",
    participationType: "Individual",
    durationMinutes: 30,
    prepDescription: null,
    description:
      "A typing competition that measures how quickly and accurately participants type provided passages, testing speed, precision, concentration and consistency.",
    rules:
      "Participants compete individually in a 30-minute session. Everyone receives the same passages in the same order. Mistakes affect accuracy and scoring.",
    instructions:
      "Enter the session with the event pass, type each passage in order and continue through the configured passages until the session ends.",
    published: true,
  },
  {
    slug: "ui-battle",
    name: "UI Battle",
    category: "UI/UX Design and Creativity",
    mode: "Offline competition and judging",
    participationType: "Individual",
    durationMinutes: 30,
    prepDescription: null,
    description:
      "A rapid interface-design competition where participants receive a design brief and independently create an attractive, functional and user-friendly interface in 30 minutes.",
    rules:
      "Individual participation. The brief is revealed at the start, the design must be completed within the allotted time and pre-made designs created for the announced challenge are not allowed.",
    instructions:
      "Register through the event website, receive the brief at the start, work independently with permitted design tools and present or hand in the work by the deadline.",
    published: true,
  },
  {
    slug: "lackathon",
    name: "Hackathon — Lackathon",
    category: "Innovation, Development and Problem Solving",
    mode: "Offline competition and judging",
    participationType: "Individual or team of 2–4",
    durationMinutes: 1470,
    prepDescription: "1 day of preparation + 30-minute presentation",
    description:
      "A development and innovation competition where participants receive a problem statement one day before the event, build a solution during the preparation period and present it on event day.",
    rules:
      "Participants may compete individually or in teams of 2–4. Each participant or team receives a 30-minute presentation slot on event day. Judging is manual and outside the Digital Arena.",
    instructions:
      "Register through the event website, complete team registration where applicable, build a solution during the preparation period and present and demonstrate it in the assigned 30-minute slot.",
    published: true,
  },
  {
    slug: "codequest",
    name: "CODEQUEST — Tech Treasure Relay",
    category: "Team Investigation, Logic and Puzzle Solving",
    mode: "Indoor treasure hunt — computer lab",
    participationType: "Teams",
    durationMinutes: 30,
    prepDescription: "Duration and turn length to be announced",
    description:
      "A team-based indoor treasure hunt in the computer lab where players find clues, decode puzzles and pass the relay to teammates.",
    rules:
      "Teams investigate in turns; one member is active at a time. Total duration, turn length and team-size limits will be announced.",
    instructions:
      "Work with your team to find and connect clues, solve puzzles and hand the investigation to the next player when your turn ends.",
    published: true,
  },
];

export const CANONICAL_EVENT_SLUGS: string[] = CONFIRMED_EVENTS.map((event) => event.slug);

export function isCanonicalEventSlug(slug: string | null | undefined): boolean {
  return typeof slug === "string" && CANONICAL_EVENT_SLUGS.includes(slug);
}
