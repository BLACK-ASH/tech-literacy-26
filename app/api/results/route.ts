import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId") || undefined;
  const results = await prisma.result.findMany({
    where: {
      status: "published",
      ...(eventId ? { session: { eventId } } : {}),
    },
    select: {
      totalScore: true,
      rank: true,
      timeTakenMs: true,
      remarks: true,
      session: { select: { eventId: true, event: { select: { name: true } } } },
      participant: { select: { player: { select: { playerName: true } } } },
    },
    orderBy: [{ rank: "asc" }, { totalScore: "desc" }],
  });
  return NextResponse.json({
    results: results.map((r) => ({
      playerName: r.participant.player.playerName,
      eventName: r.session.event.name,
      eventId: r.session.eventId,
      totalScore: r.totalScore,
      rank: r.rank,
      timeTakenMs: r.timeTakenMs,
      remarks: r.remarks,
    })),
  });
}
