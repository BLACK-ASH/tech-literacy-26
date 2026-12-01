import { prisma } from "./db";
import {
  CHALLENGES_PER_ROUND,
  QUESTIONS_PER_ROUND,
  TYPING_PER_ROUND,
  flattenRounds,
  selectSessionRounds,
} from "./arena-rounds";

export type MissingWork = { kind: "challenge" | "question" | "passage"; id: string };

export type CompletionInput = {
  challengeIds: string[];
  questionIds: string[];
  passageIds: string[];
  completedChallengeIds: string[];
  answeredQuestionIds: string[];
  attemptedPassageIds: string[];
};

export function completionFrom(input: CompletionInput) {
  const completedChallenges = new Set(input.completedChallengeIds);
  const answeredQuestions = new Set(input.answeredQuestionIds);
  const attemptedPassages = new Set(input.attemptedPassageIds);

  const missing: MissingWork[] = [
    ...input.challengeIds.filter((id) => !completedChallenges.has(id)).map((id) => ({ kind: "challenge" as const, id })),
    ...input.questionIds.filter((id) => !answeredQuestions.has(id)).map((id) => ({ kind: "question" as const, id })),
    ...input.passageIds.filter((id) => !attemptedPassages.has(id)).map((id) => ({ kind: "passage" as const, id })),
  ];

  return { ready: missing.length === 0, missing };
}

export async function completionStatus(sessionId: string, participantId: string) {
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return { ready: false, missing: [] as MissingWork[] };

  const [challenges, questions, passages, submissions, quiz, typing] = await Promise.all([
    prisma.challenge.findMany({ where: { eventId: session.eventId }, select: { id: true, order: true } }),
    prisma.quizQuestion.findMany({ where: { eventId: session.eventId }, select: { id: true, order: true } }),
    prisma.typingPassage.findMany({ where: { eventId: session.eventId }, select: { id: true, order: true } }),
    prisma.submission.findMany({
      where: { sessionId, participantId, kind: "submit", status: "completed" },
      select: { challengeId: true },
    }),
    prisma.quizAttempt.findFirst({
      where: { sessionId, participantId },
      orderBy: { submittedAt: "desc" },
      select: { answers: true, finalizedReason: true },
    }),
    prisma.typingAttempt.findMany({ where: { sessionId, participantId }, select: { passageId: true } }),
  ]);

  const selectedChallenges = flattenRounds(selectSessionRounds(challenges, sessionId, CHALLENGES_PER_ROUND));
  const selectedQuestions = flattenRounds(selectSessionRounds(questions, sessionId, QUESTIONS_PER_ROUND));
  const selectedPassages = flattenRounds(selectSessionRounds(passages, sessionId, TYPING_PER_ROUND));
  const answers = (quiz?.answers as Record<string, string> | null) || {};

  return completionFrom({
    challengeIds: selectedChallenges.map((challenge) => challenge.id),
    questionIds: selectedQuestions.map((question) => question.id),
    passageIds: selectedPassages.map((passage) => passage.id),
    completedChallengeIds: submissions.map((submission) => submission.challengeId),
    answeredQuestionIds: quiz?.finalizedReason
      ? selectedQuestions.map((question) => question.id)
      : selectedQuestions.filter((question) => answers[question.id]).map((question) => question.id),
    attemptedPassageIds: typing.map((attempt) => attempt.passageId),
  });
}
