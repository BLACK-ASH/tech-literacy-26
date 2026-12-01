export type ResultChallenge = { id: string; title: string };

export type ResultSubmission = {
  challengeId: string;
  status: string;
  scoreDelta: number;
};

export type ResultQuizAttempt = {
  answers: unknown;
  score: number | null;
} | null;

export type ResultQuizQuestion = {
  id: string;
  correctOption: string;
};

export type ResultTypingAttempt = {
  passageId: string;
  wpm: number;
  accuracy: number;
};

export type ResultBreakdown = {
  challenges: Array<{
    id: string;
    title: string;
    bestScore: number;
    attempts: number;
    passed: boolean;
  }>;
  quiz: {
    correct: number;
    total: number;
    score: number | null;
  };
  typing: Array<{
    passageId: string;
    wpm: number;
    accuracy: number;
  }>;
};

export function resultBreakdown(input: {
  challenges: ResultChallenge[];
  submissions: ResultSubmission[];
  quizAttempt: ResultQuizAttempt;
  quizQuestions: ResultQuizQuestion[];
  typingAttempts: ResultTypingAttempt[];
}): ResultBreakdown {
  const submissionsByChallenge = new Map<string, ResultSubmission[]>();
  for (const submission of input.submissions) {
    const list = submissionsByChallenge.get(submission.challengeId) ?? [];
    list.push(submission);
    submissionsByChallenge.set(submission.challengeId, list);
  }

  const challenges = input.challenges.map((challenge) => {
    const attempts = submissionsByChallenge.get(challenge.id) ?? [];
    const completed = attempts.filter((attempt) => attempt.status === "completed");
    const bestScore = completed.reduce((best, attempt) => Math.max(best, attempt.scoreDelta), 0);
    return {
      id: challenge.id,
      title: challenge.title,
      bestScore,
      attempts: attempts.length,
      passed: completed.length > 0,
    };
  });

  const answers = (input.quizAttempt?.answers as Record<string, string> | null) ?? {};
  const correct = input.quizQuestions.filter((question) => answers[question.id] === question.correctOption).length;
  const quiz = {
    correct,
    total: input.quizQuestions.length,
    score: input.quizAttempt?.score ?? null,
  };

  const bestTyping = new Map<string, ResultTypingAttempt>();
  for (const attempt of input.typingAttempts) {
    const current = bestTyping.get(attempt.passageId);
    if (!current || attempt.wpm > current.wpm || (attempt.wpm === current.wpm && attempt.accuracy > current.accuracy)) {
      bestTyping.set(attempt.passageId, attempt);
    }
  }

  return {
    challenges,
    quiz,
    typing: [...bestTyping.values()],
  };
}
