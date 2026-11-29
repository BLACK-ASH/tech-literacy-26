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
    include: {
      event: { select: { id: true, name: true } },
      announcements: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

  const isAdmin = current.user.role === "admin";
  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId: id, playerId: current.profile.id } },
  });
  if (!isAdmin && !participant) {
    return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  }

  return NextResponse.json({
    session: { ...session, remainingSeconds: computeRemaining(session) },
    participant,
  });
}