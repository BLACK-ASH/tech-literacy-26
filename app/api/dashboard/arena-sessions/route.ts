import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { isArenaEventSlug } from "@/lib/arena-routing";

export async function GET() {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { profile } = current;
  const sessions = await prisma.session.findMany({
    where: {
      status: { in: ["waiting", "live", "paused"] },
      OR: [
        { event: { registrations: { some: { playerId: profile.id, status: "active" } } } },
        { participants: { some: { playerId: profile.id } } },
      ],
    },
    select: {
      id: true,
      status: true,
      event: { select: { name: true, slug: true } },
      participants: { where: { playerId: profile.id }, select: { id: true }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return NextResponse.json({
    sessions: sessions
      .filter((session) => isArenaEventSlug(session.event.slug))
      .map((session) => ({
        id: session.id,
        status: session.status,
        event: session.event,
        hasParticipant: session.participants.length > 0,
      })),
  });
}
