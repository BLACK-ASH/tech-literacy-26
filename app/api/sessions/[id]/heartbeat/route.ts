import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { enforceReconnectWindow } from "@/lib/reconnect";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId: id, playerId: current.profile.id } },
  });
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 404 });
  const timedOut = await enforceReconnectWindow(participant.id);
  if (timedOut) return NextResponse.json({ participant, reconnectTimeout: true });
  const updated = await prisma.sessionParticipant.update({
    where: { id: participant.id },
    data: { lastSeenAt: new Date() },
  });
  return NextResponse.json({ participant: updated });
}