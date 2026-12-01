import { prisma } from "./db";
import { scoreQuiz } from "./quiz";

export type ScoreRow = {
  participantId: string;
  totalScore: number;
  timeTakenMs: number;
  failedAttempts: number;
};

export function scoreCodeChallenge(
  submissions: { points: number; passedTests: number; totalTests: number }[],
  penalty: number,
) {
  let best = 0;
  let failedAttempts = 0;
  for (const s of submissions) {
    const total = s.totalTests || 1;
    const credit = Math.round(s.points * (s.passedTests / total));
    if (credit > best) best = credit;
    if (s.passedTests < total) failedAttempts++;
  }
  return { score: Math.max(0, best - penalty * failedAttempts), failedAttempts };
}

export function scoreTyping(wpm: number, accuracy: number) {
  return Math.round(wpm * (accuracy / 100));
}

export function mergeResultRows(
  existing: { participantId: string; totalScore: number; manuallyAdjusted?: boolean }[],
  computed: ScoreRow[],
  timeTieBreak: string,
) {
  const overrides = new Map(
    existing.filter((r) => r.manuallyAdjusted).map((r) => [r.participantId, r.totalScore]),
  );
  return rankResults(
    computed.map((row) => overrides.has(row.participantId) ? { ...row, totalScore: overrides.get(row.participantId)! } : row),
    timeTieBreak,
  );
}

export function rankResults(rows: ScoreRow[], timeTieBreak: string) {
  return [...rows]
    .sort((a, b) => {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      const time = timeTieBreak === "desc"
        ? b.timeTakenMs - a.timeTakenMs
        : a.timeTakenMs - b.timeTakenMs;
      if (time !== 0) return time;
      return a.failedAttempts - b.failedAttempts;
    })
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

export async function computeSessionResults(sessionId: string, options: { participantId?: string } = {}) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { participants: true },
  });
  if (!session) return [];

  const config = await prisma.scoringConfig.findUnique({ where: { eventId: session.eventId } });
  const penalty = config?.penaltyPerFailure ?? 2;
  const negative = config?.quizNegativeMarking ?? 0;
  const timeTieBreak = config?.timeTieBreak || "asc";

  const [submissions, quizAttempts, typingAttempts, questions] = await Promise.all([
    prisma.submission.findMany({
      where: { sessionId, kind: "submit", status: "completed" },
      include: { challenge: true },
    }),
    prisma.quizAttempt.findMany({ where: { sessionId, finalizedReason: { not: null } } }),
    prisma.typingAttempt.findMany({ where: { sessionId } }),
    prisma.quizQuestion.findMany({ where: { eventId: session.eventId } }),
  ]);

  const baseTime = session.startedAt?.getTime()
    ?? (session.endedAt ? session.endedAt.getTime() - session.durationSeconds * 1000 : Date.now());

  const rows: ScoreRow[] = session.participants.map((participant) => {
    const own = submissions.filter((s) => s.participantId === participant.id);
    const byChallenge = new Map<string, typeof own>();
    for (const submission of own) {
      const group = byChallenge.get(submission.challengeId) || [];
      group.push(submission);
      byChallenge.set(submission.challengeId, group);
    }

    let codeScore = 0;
    let failedAttempts = 0;
    for (const group of byChallenge.values()) {
      const scored = scoreCodeChallenge(
        group.map((s) => ({ points: s.challenge.points, passedTests: s.passedTests, totalTests: s.totalTests })),
        penalty,
      );
      codeScore += scored.score;
      failedAttempts += scored.failedAttempts;
    }

    const quiz = quizAttempts
      .filter((a) => a.participantId === participant.id)
      .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime())[0];
    const quizScore = quiz
      ? scoreQuiz(questions, (quiz.answers as Record<string, string>) || {}, negative)
      : 0;

    const typing = typingAttempts.filter((a) => a.participantId === participant.id);
    const typingScore = typing.length ? Math.max(...typing.map((a) => scoreTyping(a.wpm, a.accuracy))) : 0;

    const times = [
      ...own.map((s) => s.createdAt.getTime()),
      ...(quiz ? [quiz.submittedAt.getTime()] : []),
      ...typing.map((a) => a.completedAt.getTime()),
    ];
    const last = times.length ? Math.max(...times) : Date.now();
    const timeTakenMs = Math.max(0, last - baseTime);

    return {
      participantId: participant.id,
      totalScore: Math.max(0, codeScore + quizScore + typingScore),
      timeTakenMs,
      failedAttempts,
    };
  });

  const existingResults = await prisma.result.findMany({
    where: { sessionId },
    select: { participantId: true, totalScore: true, manuallyAdjusted: true },
  });
  const ranked = mergeResultRows(existingResults, rows, timeTieBreak);
  for (const row of ranked) {
    if (options.participantId && row.participantId !== options.participantId) continue;
    await prisma.result.upsert({
      where: { sessionId_participantId: { sessionId, participantId: row.participantId } },
      create: {
        sessionId,
        participantId: row.participantId,
        totalScore: row.totalScore,
        rank: row.rank,
        timeTakenMs: row.timeTakenMs,
        status: "pending",
      },
      update: { totalScore: row.totalScore, rank: row.rank, timeTakenMs: row.timeTakenMs },
    });
    await prisma.sessionParticipant.update({
      where: { id: row.participantId },
      data: { finalScore: row.totalScore, rank: row.rank },
    });
  }
  return ranked;
}
