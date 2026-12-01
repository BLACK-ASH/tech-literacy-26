import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { QUESTIONS_PER_ROUND, selectSessionRoundsFlat, ROUND_ORDER_SIZE } from "@/lib/arena-rounds";

export async function GET(_request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;

  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant && current.user.role !== "admin") {
    return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  }

  const questions = await prisma.quizQuestion.findMany({
    where: { eventId: session.eventId },
    orderBy: { order: "asc" },
    select: { id: true, text: true, options: true, points: true, order: true },
  });
  const rounds = selectSessionRoundsFlat(questions, sessionId, QUESTIONS_PER_ROUND);
  const selected = rounds.flatMap((round, roundIndex) =>
    round.map((question, position) => ({ ...question, order: roundIndex * ROUND_ORDER_SIZE + position })),
  );

  const attempt = await prisma.quizAttempt.findFirst({
    where: { sessionId, participantId: participant?.id },
    orderBy: { submittedAt: "desc" },
  });

  return NextResponse.json({
    questions: selected,
    savedAnswers: (attempt?.answers as Record<string, string>) || {},
    finalized: Boolean(attempt?.finalizedReason),
    finalizedReason: attempt?.finalizedReason || null,
    score: attempt?.score ?? null,
  });
}