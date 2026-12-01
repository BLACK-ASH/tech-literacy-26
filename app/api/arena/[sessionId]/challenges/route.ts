import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { computeRemaining } from "@/lib/sessions";
import { CHALLENGES_PER_ROUND, flattenRounds, selectSessionRoundsFlat, ROUND_ORDER_SIZE } from "@/lib/arena-rounds";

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

  if (participant && session.status === "live") {
    await prisma.sessionParticipant.update({
      where: { id: participant.id },
      data: { status: "active", lastSeenAt: new Date() },
    });
  }

  const challenges = await prisma.challenge.findMany({
    where: { eventId: session.eventId },
    include: {
      testCases: { orderBy: { order: "asc" } },
    },
    orderBy: { order: "asc" },
  });

  // Hide hidden test inputs/expected outputs from players.
  const safe = challenges.map((challenge) => ({
    id: challenge.id,
    type: challenge.type,
    title: challenge.title,
    description: challenge.description,
    difficulty: challenge.difficulty,
    points: challenge.points,
    order: challenge.order,
    languageConfig: challenge.languageConfig,
    content: challenge.content,
    sampleTests: challenge.testCases
      .filter((tc) => tc.kind !== "hidden")
      .map((tc) => ({ id: tc.id, input: tc.input, expectedOutput: tc.expectedOutput, order: tc.order })),
  }));

  const rawRounds = selectSessionRoundsFlat(safe, sessionId, CHALLENGES_PER_ROUND);
  const rounds = rawRounds.map((round, roundIndex) =>
    round.map((challenge, position) => ({ ...challenge, order: roundIndex * ROUND_ORDER_SIZE + position })),
  );

  return NextResponse.json({
    session: { id: session.id, status: session.status, remainingSeconds: computeRemaining(session) },
    challenges: flattenRounds(rounds),
    rounds,
  });
}