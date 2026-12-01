import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { CANONICAL_EVENT_SLUGS } from "@/lib/event-seed-data";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const events = await prisma.event.findMany({
    where: { slug: { in: CANONICAL_EVENT_SLUGS } },
    include: { _count: { select: { registrations: true, teams: true, sessions: true, challenges: true } } },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ events });
}

export async function POST() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json(
    { error: "Event creation and deletion are disabled; the seven canonical events are fixed" },
    { status: 405 },
  );
}
