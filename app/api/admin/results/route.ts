import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("sessionId") || undefined;
  const eventId = url.searchParams.get("eventId") || undefined;
  const status = url.searchParams.get("status") || undefined;

  const results = await prisma.result.findMany({
    where: {
      ...(sessionId ? { sessionId } : {}),
      ...(status ? { status } : {}),
      ...(eventId ? { session: { eventId } } : {}),
    },
    include: { participant: { include: { player: true } }, session: { include: { event: true } } },
    orderBy: [{ rank: "asc" }, { totalScore: "desc" }],
  });
  return NextResponse.json({ results });
}
