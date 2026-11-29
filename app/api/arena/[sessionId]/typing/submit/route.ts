import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { typingSubmissionSchema, validationError } from "@/lib/validation";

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

  const passage = await prisma.typingPassage.findUnique({ where: { id: passageId } });
  if (!passage || passage.eventId !== session.eventId) {
    return NextResponse.json({ error: "Passage not found" }, { status: 404 });
  }

  const totalChars = typedText.length || 1;
  const words = typedText.length / 5;
  const minutes = timeMs > 0 ? timeMs / 60000 : 1 / 60;
  const wpm = words / minutes;
  const accuracy = Math.max(0, ((totalChars - errors) / totalChars) * 100);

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