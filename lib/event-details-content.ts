export type EventDetailContentSection = {
  heading: string;
  paragraphs?: string[];
  steps?: string[];
  bullets?: string[];
};

const generalRules: EventDetailContentSection = {
  heading: "General rules",
  bullets: [
    "Complete registration and follow the organizers' reporting instructions.",
    "Arrive at the assigned venue before your event begins; late entry is subject to the organizers' decision.",
    "Follow instructions from coordinators, judges and invigilators.",
    "Cheating, plagiarism, impersonation, unauthorized collaboration and interference with another participant's work are prohibited.",
    "Use only the tools, materials and assistance permitted for your event.",
    "Respect college property, lab equipment, event materials and other participants.",
    "Mobile phones and internet access may be restricted depending on the event; event-specific rules take priority.",
    "Report technical, material or safety problems to the coordinator instead of resolving equipment or electrical issues yourself.",
    "Follow announced deadlines and submission instructions, and raise scoring concerns through the announced review process.",
  ],
};

export const eventDetailsContent: Record<string, EventDetailContentSection[]> = {
  "code-rush": [
    {
      heading: "Overview",
      paragraphs: [
        "Code Rush is a 30-minute timed programming competition. Participants solve coding problems using programming knowledge, logical reasoning and problem-solving skills, and complete as many challenges as possible before the deadline.",
        "Each problem includes a description, constraints and sample input and output examples. Participants write and test solutions using one of the programming languages announced by the organizers.",
      ],
    },
    {
      heading: "How it works",
      steps: [
        "Receive access to the programming problems when the competition begins.",
        "Read each problem statement and choose the order in which to solve the challenges.",
        "Write a solution using an announced programming language and test it against the sample tests.",
        "Submit the solution for evaluation against the hidden test cases.",
        "Move to another problem or improve an earlier solution while time remains.",
        "Submit all work before the 30-minute deadline.",
      ],
    },
    {
      heading: "Rules and regulations",
      bullets: [
        "Participation is strictly individual; discussion and collaboration are not allowed.",
        "Solve only the announced problems and use only the announced languages.",
        "Sample tests may be used for practice, but passing them alone does not guarantee a correct solution.",
        "Solutions must satisfy the problem requirements, including relevant edge cases.",
        "Compilation errors, runtime errors and incorrect outputs count as unsuccessful submissions.",
        "Do not share solutions, copy another participant's code or seek outside help.",
        "Submissions after the deadline are not considered unless the organizers announce an extension.",
      ],
    },
    {
      heading: "Evaluation and ranking",
      bullets: [
        "Each problem has an assigned point value; a fully correct solution receives that value.",
        "Partial credit may be awarded according to the proportion of test cases passed.",
        "The best evaluated attempt is used for the correctness portion of a problem's score.",
        "Failed submissions reduce that problem's score under the announced rule, and the problem score cannot fall below zero.",
        "Final ranking is based on total score; completion time and submission time may be used as tie-breakers.",
      ],
    },
    {
      heading: "Participant preparation",
      paragraphs: [
        "Revise programming fundamentals, conditionals, loops, arrays and strings, functions and common problem-solving patterns. Be comfortable reading a problem statement and testing boundary cases.",
      ],
    },
    generalRules,
  ],
  "bug-hunt": [
    {
      heading: "Overview",
      paragraphs: [
        "Bug Hunt is a 30-minute practical debugging competition. Participants receive programs containing intentional errors and must inspect, correct and test the code so that it behaves as expected.",
        "The event tests code reading, debugging ability, logical thinking and understanding of programming fundamentals.",
      ],
    },
    {
      heading: "Challenge format",
      bullets: [
        "Each challenge is an independent buggy program with a description of the expected behavior.",
        "A challenge may contain syntax errors, logical errors, incorrect conditions or comparisons, loop and iteration mistakes, calculation or operator errors, runtime errors, or edge-case handling problems.",
        "Challenges may include sample input and output examples for checking a corrected program.",
      ],
    },
    {
      heading: "How it works",
      steps: [
        "Receive multiple independent debugging challenges when the competition begins.",
        "Select a challenge and inspect the provided source code.",
        "Identify the defects and modify the code to correct its behavior.",
        "Test the corrected program against the provided sample cases.",
        "Submit the corrected solution for evaluation against the hidden cases.",
        "Retry the challenge or move to another one while time remains, and submit all work before the 30-minute deadline.",
      ],
    },
    {
      heading: "Rules and regulations",
      bullets: [
        "Participation is strictly individual; collaboration and sharing fixes are not allowed.",
        "Correct the supplied program rather than replace the task with an unrelated solution.",
        "The corrected program must produce the behavior described in the challenge.",
        "Use only the languages announced for Bug Hunt, and attempt challenges in any order.",
        "Compilation errors, runtime errors and incorrect outputs count as unsuccessful submissions.",
        "Do not copy another participant's correction or obtain outside help.",
        "Submissions after the deadline are not considered unless the organizers announce an extension.",
      ],
    },
    {
      heading: "Evaluation and ranking",
      bullets: [
        "Each challenge has an assigned point value; full points are awarded when the corrected program passes all evaluation cases.",
        "Partial credit may be awarded based on the proportion of cases passed.",
        "The best evaluated attempt is used for the correctness portion of a challenge's score.",
        "Failed submissions reduce that challenge's score under the announced rule, and the score cannot fall below zero.",
        "Final ranking is based on total score; completion time and submission time may be used as tie-breakers.",
      ],
    },
    {
      heading: "Participant preparation",
      paragraphs: [
        "Revise syntax, conditions, loops, functions, arrays and strings, and common programming mistakes. Practice reading unfamiliar code and tracing its execution, and focus on finding the cause of a defect rather than changing code until it appears to work.",
      ],
    },
    generalRules,
  ],
  "tech-quiz-arena": [
    {
      heading: "Overview",
      paragraphs: [
        "Tech Quiz Arena is a 30-minute individual quiz that tests knowledge of technology and computing. It covers technical concepts, computing fundamentals and general technology awareness.",
        "The complete question set is available together under one overall session timer, so participants manage their time across all questions.",
      ],
    },
    {
      heading: "Question format",
      bullets: [
        "The quiz uses multiple-choice questions (MCQs) only.",
        "Each question has a set of answer options and one correct answer.",
        "All questions are made available together.",
        "Participants may move between questions, leave questions unanswered and revise selections before final submission.",
      ],
    },
    {
      heading: "How it works",
      steps: [
        "Read the complete question set when the competition begins.",
        "Select an answer for each question and manage time across the paper.",
        "Leave a question unanswered and return to it later if needed.",
        "Change selected answers while the competition is open.",
        "Submit the complete answer sheet once, before the deadline.",
      ],
    },
    {
      heading: "Rules and regulations",
      bullets: [
        "Participation is strictly individual, and answers must be given independently.",
        "Only one final answer sheet is accepted from each participant.",
        "Answers may be changed before final submission but not after the sheet has been finalized.",
        "Do not communicate answers, share question content or seek outside assistance.",
        "Phones, search engines, notes and other reference material are not allowed unless the organizers explicitly permit them.",
        "The complete answer sheet must be submitted within the 30-minute limit.",
      ],
    },
    {
      heading: "Evaluation and ranking",
      bullets: [
        "Each question carries the point value announced by the organizers.",
        "Correct answers receive their assigned points; incorrect and unanswered answers receive zero under the default no-negative-marking rule.",
        "Answers are evaluated after submission or when the competition closes, according to the organizers' instructions.",
        "Final ranking is based on total score; earlier final submission may be used as a tie-breaker when scores are equal.",
      ],
    },
    {
      heading: "Participant preparation",
      paragraphs: [
        "Review computing fundamentals, programming concepts, operating systems, databases, networking, cybersecurity, internet technologies and notable technology developments.",
      ],
    },
    generalRules,
  ],
  "keyboard-ninjas": [
    {
      heading: "Overview",
      paragraphs: [
        "Keyboard Ninjas is a 30-minute typing competition that measures how quickly and accurately participants type provided passages. It tests speed, precision, concentration and consistency.",
        "All participants receive the same passages in the same order, and the competition uses several shorter passages instead of one continuous passage.",
      ],
    },
    {
      heading: "Passage format",
      bullets: [
        "Type the displayed text as accurately as possible.",
        "Typing errors are recorded and affect the accuracy score.",
        "Participants may continue typing without correcting every mistake, but errors still count toward accuracy.",
      ],
    },
    {
      heading: "How it works",
      steps: [
        "The first passage is displayed when the competition begins.",
        "Type the passage in the provided typing area.",
        "Move to the next passage once the current one is completed.",
        "Continue through the passages in the announced order while time remains.",
        "Stop when the competition ends after 30 minutes and review the recorded results.",
      ],
    },
    {
      heading: "Rules and regulations",
      bullets: [
        "Participation is strictly individual, and every participant types the same passage sequence.",
        "Type the displayed passages yourself; copying, pasting, scripts, macros, automated typing tools and outside assistance are prohibited.",
        "Do not interfere with another participant's workstation.",
        "Accuracy matters as well as speed; random characters do not improve the result.",
        "Follow the passage order and stop when the competition ends.",
      ],
    },
    {
      heading: "Measurements and ranking",
      bullets: [
        "The event records Words per minute (WPM), typing accuracy, the number of incorrect characters, and passage completion and progress.",
        "The effective typing score is calculated as: Effective WPM = WPM × (Accuracy ÷ 100).",
        "The displayed result is rounded to the nearest whole number.",
        "Participants are ranked by effective WPM, with earlier completion used as a tie-breaker if required.",
      ],
    },
    {
      heading: "Participant preparation",
      paragraphs: [
        "Practice typing ordinary paragraphs with attention to both speed and accuracy. Use a comfortable typing posture and avoid sacrificing accuracy for raw speed.",
      ],
    },
    generalRules,
  ],
  "ui-battle": [
    {
      heading: "Overview",
      paragraphs: [
        "UI Battle is a 30-minute rapid interface-design competition held offline. Participants receive a surprise design brief and independently create an attractive, clear and user-friendly interface within the allotted time.",
        "The event tests creativity, design thinking, layout, usability and visual communication.",
      ],
    },
    {
      heading: "How it works",
      steps: [
        "Report to the assigned venue before the competition begins.",
        "Review the design brief when organizers reveal it at the start of the event.",
        "Plan an approach and create a design independently using an allowed tool or method.",
        "Complete and submit or present the work within 30 minutes.",
        "Judges review the submitted designs after the competition.",
      ],
    },
    {
      heading: "Rules and regulations",
      bullets: [
        "Participation is strictly individual, and the design brief is revealed only at the start of the competition.",
        "Create the response within the allotted time; do not submit a pre-made design created for the announced challenge.",
        "Use only the design software and supporting assets permitted by the organizers.",
        "Do not copy another participant's work.",
        "Submit or present the work using the method announced before the competition starts.",
        "Late submissions may be disqualified unless the organizers announce an extension, and judges' decisions are final subject to the announced review process.",
      ],
    },
    {
      heading: "Suggested judging criteria",
      bullets: [
        "Brief adherence: does the design address the announced problem and requirements?",
        "Visual hierarchy and layout: is the information organized clearly?",
        "Usability: is the interface understandable and easy to navigate?",
        "Creativity: does the design show thoughtful and original ideas?",
        "Completeness and presentation: is the submission sufficiently developed and clearly presented?",
        "The organizers should announce any score weights before judging begins.",
      ],
    },
    {
      heading: "Participant preparation",
      paragraphs: [
        "Be familiar with at least one design tool or a permitted sketching method. Practice layout, typography, spacing, color selection, visual hierarchy and basic usability principles.",
        "Designs are evaluated manually by judges after the competition.",
      ],
    },
    generalRules,
  ],
  lackathon: [
    {
      heading: "Overview",
      paragraphs: [
        "Lackathon is a development and innovation competition. Participants receive a problem statement one day before the event, use the preparation period to design and build a solution, and present and demonstrate their work on event day.",
        "Individuals or teams of 2–4 members can enter. Each participant or team receives a 30-minute presentation slot, and evaluation is conducted manually by judges.",
      ],
    },
    {
      heading: "How it works",
      steps: [
        "Receive the problem statement and competition guidelines one day before the event.",
        "Compete individually or in teams of 2–4 members.",
        "Use the preparation period to plan and develop a solution to the announced problem.",
        "Prepare a prototype, application, website, automation or another relevant technical solution using your own development environment and permitted tools.",
        "Attend the assigned presentation slot on event day, give a 30-minute presentation and demonstrate the working solution.",
        "Explain the problem, proposed solution, implementation and important technical decisions, then answer questions from the evaluators.",
      ],
    },
    {
      heading: "Team rules",
      bullets: [
        "A team must contain 2–4 members and identify one member as the team leader or primary contact.",
        "Confirm the final team membership before registration closes.",
        "Members should contribute to the project and understand the work being presented.",
        "Membership changes after the announced registration deadline require organizer approval.",
      ],
    },
    {
      heading: "Event rules and regulations",
      bullets: [
        "The solution must address the problem statement released by the organizers.",
        "Do not present a completed project created before the problem announcement as though it was developed for the announced challenge.",
        "Existing frameworks, libraries, APIs and development tools may be used.",
        "AI tools may be used, but participants must disclose their use when asked and explain the resulting implementation.",
        "Ensure permission to use any external assets, code or services included in the project.",
        "Keep the project ready for demonstration during the assigned slot and do not misrepresent work or contributions.",
        "Judges may ask about the implementation, design choices, limitations and individual contributions.",
      ],
    },
    {
      heading: "Suggested judging criteria",
      bullets: [
        "Problem understanding: how well does the solution address the announced problem?",
        "Functionality: does the solution work, and can the important features be demonstrated?",
        "Creativity and usefulness: is the approach thoughtful and useful?",
        "Technical execution: are the implementation and technical choices appropriate?",
        "Presentation and explanation: can the participant or team communicate the solution clearly and answer questions?",
        "Team contribution: can team members explain and demonstrate their contributions?",
        "The organizers should announce score weights and any presentation-time allocation before the sessions.",
      ],
    },
    {
      heading: "Participant preparation",
      paragraphs: [
        "Prepare a development environment, verify that the project can run and keep the demonstration ready. Teams should agree on responsibilities and ensure that every member understands the submitted solution.",
        "Evaluation takes place outside the arena and is conducted manually by judges.",
      ],
    },
    generalRules,
  ],
  codequest: [
    {
      heading: "Overview",
      paragraphs: [
        "CODEQUEST — Tech Treasure Relay is a team-based indoor, station-based treasure hunt in the computer lab. Participants investigate a mystery by finding, decoding and connecting a series of clues that combine logical reasoning, observation, general knowledge, technology-related puzzles and real-world clues.",
        "The competition follows a relay format with one active investigator per team at a time. The total duration, turn length and team-size limit will be announced by the organizers.",
      ],
    },
    {
      heading: "Core objective and relay",
      bullets: [
        "Work together to uncover connected clues and solve the final mystery, which may be a code, phrase, location within the lab, identity or another solution defined in the briefing.",
        "Only one member actively investigates at any moment; the remaining teammates stay at the designated team area.",
        "The active player searches only the permitted zones, examines clues, solves puzzles and relays useful information to the team.",
        "Teams may switch players early through the announced handover method, and the next player becomes active only after the handover is acknowledged by the organizer.",
        "Teams choose their own rotation order unless the organizers announce a fixed order, and no player continues searching after their turn ends.",
      ],
    },
    {
      heading: "How it works",
      steps: [
        "Report to the computer lab and receive the event briefing, team identification and starting instructions.",
        "Note the investigation boundaries, relay procedure, turn length and answer submission method explained by the organizers.",
        "The first team member investigates while the rest of the team stays in the designated area.",
        "The active member records or relays useful information to teammates, who combine clues from earlier turns and plan the next investigation.",
        "Hand over to the next teammate when the turn ends or when an early switch is acknowledged.",
        "Continue the relay until the team solves the final mystery or the overall event time ends.",
        "Submit the final answer in the format and at the location specified in the briefing.",
      ],
    },
    {
      heading: "Investigation and clue rules",
      bullets: [
        "Inspect only the areas and materials identified by the organizers as part of the game.",
        "Do not force open, move, damage or tamper with furniture, computer equipment, lab equipment, doors, cabinets or other room property.",
        "Do not remove a clue or object from its marked location unless the instructions explicitly permit it, and return permitted items as instructed.",
        "Do not enter another team's area, interfere with another team's materials or intentionally reveal answers to other teams.",
        "No running, pushing, shouting over other teams or unsafe movement is permitted.",
        "Phones, internet searches, outside help and personal reference material are not permitted unless the organizers explicitly allow them in the briefing.",
        "Do not use lab computers or equipment for activities unrelated to the announced puzzles.",
      ],
    },
    {
      heading: "Team conduct and fairness",
      bullets: [
        "Work only with registered team members, and do not receive hints or answers from spectators or other teams.",
        "Do not conceal, alter, destroy or relocate clues to gain an advantage.",
        "Follow the organizers' instructions on safety, room boundaries and clue handling at all times.",
        "Organizers may invalidate a clue, answer or attempt if materials have been tampered with or rules have been breached.",
      ],
    },
    {
      heading: "Scoring and details to be announced",
      bullets: [
        "The organizers will announce a simple scoring sheet before the event.",
        "Credit is given for correctly solved clue checkpoints or puzzles and for the correct final mystery solution.",
        "No deduction is applied for an incorrect answer unless a penalty has been announced before the event.",
        "If teams finish with the same score, the earliest verified correct final submission may be used as the tie-breaker, and any hint-related scoring effect will be announced before the competition starts.",
        "The team-size limit, total duration, turn length, number of investigation zones and clue checkpoints, start format, scoring values and final answer format will be announced by the organizers.",
      ],
    },
    {
      heading: "Participant preparation",
      paragraphs: [
        "Bring a pen and be ready to observe, take notes, communicate clearly and solve clues as a team. The organizers will confirm the team-size limit and whether any additional stationery is required.",
      ],
    },
    generalRules,
  ],
};
