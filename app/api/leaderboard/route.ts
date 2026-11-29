import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  if (!eventId) return NextResponse.json({ error: "eventId required" }, { status: 400 });

  const config = await prisma.scoringConfig.findUnique({ where: { eventId } });
  if (!config?.leaderboardVisible) {
    return NextResponse.json({ error: "Leaderboard hidden" }, { status: 403 });
  }

  const session = await prisma.session.findFirst({
    where: { eventId, status: "ended" },
    orderBy: { endedAt: "desc" },
    select: { id: true },
  });
  if (!session) return NextResponse.json({ leaderboard: [] });

  const results = await prisma.result.findMany({
    where: { sessionId: session.id, status: "published" },
    select: {
      totalScore: true,
      rank: true,
      timeTakenMs: true,
      participant: { select: { player: { select: { playerName: true } } } },
    },
    orderBy: [{ rank: "asc" }, { totalScore: "desc" }],
  });

  return NextResponse.json({
    leaderboard: results.map((r) => ({
      playerName: r.participant.player.playerName,
      totalScore: r.totalScore,
      rank: r.rank,
      timeTakenMs: r.timeTakenMs,
    })),
  });
}
