import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { typingSubmissionSchema, validationError } from "@/lib/validation";
import { canParticipantAct } from "@/lib/participants";
import { rateLimitOrResponse } from "@/lib/rate-limit-response";
import { computeTypingMetrics } from "@/lib/typing";

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;
  const parsed = typingSubmissionSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json(validationError(parsed.error), { status: 400 });
  const { passageId, typedText, errors, timeMs, passageCompleted } = parsed.data;

  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (session.status !== "live") return NextResponse.json({ error: "Session is not live" }, { status: 409 });

  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  if (!canParticipantAct(participant.status)) return NextResponse.json({ error: "Participation ended" }, { status: 409 });
  const limited = rateLimitOrResponse(current.profile.id, "typingSubmit");
  if (limited) return limited;

  const passage = await prisma.typingPassage.findUnique({ where: { id: passageId } });
  if (!passage || passage.eventId !== session.eventId) {
    return NextResponse.json({ error: "Passage not found" }, { status: 404 });
  }

  const { wpm, accuracy } = computeTypingMetrics({ typedText, errors, timeMs });

  const attempt = await prisma.typingAttempt.create({
    data: {
      sessionId,
      participantId: participant.id,
      passageId,
      typedText,
      errors,
      wpm,
      accuracy,
      timeMs,
      passageCompleted,
    },
  });

  return NextResponse.json({ attempt, wpm, accuracy });
}