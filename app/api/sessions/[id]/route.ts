import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { computeRemaining } from "@/lib/sessions";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const session = await prisma.session.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      durationSeconds: true,
      remainingSeconds: true,
      startedAt: true,
      pausedAt: true,
      endedAt: true,
      createdAt: true,
      event: { select: { name: true } },
      announcements: {
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { id: true, message: true, createdAt: true },
      },
    },
  });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

  const isAdmin = current.user.role === "admin";
  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId: id, playerId: current.profile.id } },
    select: { id: true, status: true, terminatedReason: true, lastSeenAt: true },
  });
  if (!isAdmin && !participant) {
    return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  }

  return NextResponse.json({
    session: {
      id: session.id,
      status: session.status,
      remainingSeconds: computeRemaining(session),
      eventName: session.event.name,
      startedAt: session.startedAt,
      pausedAt: session.pausedAt,
      endedAt: session.endedAt,
      createdAt: session.createdAt,
    },
    participant,
    announcements: session.announcements,
  });
}
