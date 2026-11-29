import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { scoreQuiz } from "@/lib/quiz";
import { quizAnswersSchema, validationError } from "@/lib/validation";
import { canParticipantAct } from "@/lib/participants";
import { rateLimitOrResponse } from "@/lib/rate-limit-response";

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;
  const parsed = quizAnswersSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json(validationError(parsed.error), { status: 400 });
  const answers = parsed.data.answers;

  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (session.status !== "live") return NextResponse.json({ error: "Session is not live" }, { status: 409 });

  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  if (!canParticipantAct(participant.status)) return NextResponse.json({ error: "Participation ended" }, { status: 409 });
  const limited = rateLimitOrResponse(current.profile.id, "quizSubmit");
  if (limited) return limited;

  const [questions, config] = await Promise.all([
    prisma.quizQuestion.findMany({ where: { eventId: session.eventId } }),
    prisma.scoringConfig.findUnique({ where: { eventId: session.eventId } }),
  ]);

  const existing = await prisma.quizAttempt.findFirst({
    where: { sessionId, participantId: participant.id },
    orderBy: { submittedAt: "desc" },
  });
  if (existing?.finalizedReason === "manual") {
    return NextResponse.json({ score: existing.score, alreadyFinalized: true });
  }

  const finalAnswers = answers || (existing?.answers as Record<string, string>) || {};
  const score = scoreQuiz(questions, finalAnswers, config?.quizNegativeMarking ?? 0);

  if (existing) {
    const updated = await prisma.quizAttempt.update({
      where: { id: existing.id },
      data: { answers: finalAnswers, score, finalizedReason: "manual", submittedAt: new Date() },
    });
    return NextResponse.json({ score: updated.score });
  }

  const created = await prisma.quizAttempt.create({
    data: { sessionId, participantId: participant.id, answers: finalAnswers, score, finalizedReason: "manual" },
  });
  return NextResponse.json({ score: created.score });
}