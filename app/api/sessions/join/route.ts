import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { computeRemaining } from "@/lib/sessions";
import { joinSchema, validationError } from "@/lib/validation";
import { teamParticipationErrorForPlayer } from "@/lib/teams";

export async function POST(request: Request) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = joinSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json(validationError(parsed.error), { status: 400 });
  const passCode = parsed.data.passCode;

  const session = await prisma.session.findUnique({
    where: { passCode },
    include: { event: true },
  });
  if (!session) return NextResponse.json({ error: "Invalid pass code" }, { status: 404 });
  if (session.status === "ended") return NextResponse.json({ error: "Session ended" }, { status: 409 });

  const registration = await prisma.eventRegistration.findUnique({
    where: { eventId_playerId: { eventId: session.eventId, playerId: current.profile.id } },
  });
  if (!registration || registration.status !== "active") {
    return NextResponse.json({ error: "Not registered for this event" }, { status: 403 });
  }

  const teamError = await teamParticipationErrorForPlayer(
    session.eventId,
    session.event.participationType,
    current.profile.id,
  );
  if (teamError) return NextResponse.json({ error: teamError }, { status: 403 });

  let participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId: session.id, playerId: current.profile.id } },
  });
  if (!participant) {
    participant = await prisma.sessionParticipant.create({
      data: { sessionId: session.id, playerId: current.profile.id, status: "joined", lastSeenAt: new Date() },
    });
  } else {
    participant = await prisma.sessionParticipant.update({
      where: { id: participant.id },
      data: { lastSeenAt: new Date() },
    });
  }

  return NextResponse.json({
    session: { ...session, remainingSeconds: computeRemaining(session) },
    participant,
  });
}