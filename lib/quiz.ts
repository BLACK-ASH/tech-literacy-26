import { prisma } from "./db";

export function scoreQuiz(
  questions: { id: string; correctOption: string; points: number }[],
  answers: Record<string, string>,
  negativeMarking = 0,
) {
  let score = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correctOption) score += q.points;
    else if (answers[q.id]) score += negativeMarking;
  }
  return Math.max(0, score);
}

export async function finalizeParticipantQuiz(sessionId: string, participantId: string, reason: string) {
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return;
  const draft = await prisma.quizAttempt.findFirst({
    where: { sessionId, participantId, finalizedReason: null },
    orderBy: { submittedAt: "desc" },
  });
  if (!draft) return;
  const [questions, config] = await Promise.all([
    prisma.quizQuestion.findMany({ where: { eventId: session.eventId } }),
    prisma.scoringConfig.findUnique({ where: { eventId: session.eventId } }),
  ]);
  await prisma.quizAttempt.update({
    where: { id: draft.id },
    data: {
      score: scoreQuiz(questions, (draft.answers as Record<string, string>) || {}, config?.quizNegativeMarking ?? 0),
      finalizedReason: reason,
      submittedAt: new Date(),
    },
  });
}

export async function finalizeQuizSession(sessionId: string, reason: string) {
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return;
  const [questions, config, participants] = await Promise.all([
    prisma.quizQuestion.findMany({ where: { eventId: session.eventId } }),
    prisma.scoringConfig.findUnique({ where: { eventId: session.eventId } }),
    prisma.sessionParticipant.findMany({ where: { sessionId } }),
  ]);
  for (const participant of participants) {
    const draft = await prisma.quizAttempt.findFirst({
      where: { sessionId, participantId: participant.id, finalizedReason: null },
      orderBy: { submittedAt: "desc" },
    });
    if (draft) {
      const answers = (draft.answers as Record<string, string>) || {};
      const score = scoreQuiz(questions, answers, config?.quizNegativeMarking ?? 0);
      await prisma.quizAttempt.update({
        where: { id: draft.id },
        data: { score, finalizedReason: reason, submittedAt: new Date() },
      });
      continue;
    }
    const anyAttempt = await prisma.quizAttempt.findFirst({
      where: { sessionId, participantId: participant.id },
    });
    if (!anyAttempt) {
      await prisma.quizAttempt.create({
        data: {
          sessionId,
          participantId: participant.id,
          answers: {},
          score: 0,
          finalizedReason: reason,
        },
      });
    }
  }
}