import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { resultStateLabel } from "@/lib/admin-session-monitor";
import { toCsv } from "@/lib/csv";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const sessionId = new URL(request.url).searchParams.get("sessionId");
  const results = await prisma.result.findMany({
    where: sessionId ? { sessionId } : undefined,
    include: {
      participant: { include: { player: true } },
      session: { include: { event: true } },
    },
    orderBy: [{ totalScore: "desc" }, { rank: "asc" }],
  });

  const csv = toCsv(
    ["Rank", "Player", "Roll Number", "Event", "Session", "Score", "Time (ms)", "Status", "Publication", "Remarks"],
    results.map((result) => [
      result.rank ?? "",
      result.participant.player.playerName,
      result.participant.player.rollNumber,
      result.session.event.name,
      result.sessionId,
      result.totalScore,
      result.timeTakenMs,
      result.status,
      resultStateLabel({ final: true, status: result.status, publishedAt: result.publishedAt }),
      result.remarks || "",
    ]),
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="results-${sessionId || "all"}.csv"`,
    },
  });
}
