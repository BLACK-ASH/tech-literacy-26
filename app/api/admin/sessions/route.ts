import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";
import { createUniquePassCode } from "@/lib/sessions";
import { isArenaEventSlug } from "@/lib/arena-routing";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  const sessions = await prisma.session.findMany({
    where: eventId ? { eventId } : undefined,
    include: {
      event: { select: { id: true, name: true } },
      _count: { select: { participants: true, submissions: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return NextResponse.json({ sessions });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  const durationMinutes = Number(body.durationMinutes) || 60;
  if (!eventId) return NextResponse.json({ error: "eventId required" }, { status: 400 });

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (!isArenaEventSlug(event.slug)) return NextResponse.json({ error: "Sessions are only available for arena events" }, { status: 400 });

  const passCode = await createUniquePassCode();
  const session = await prisma.session.create({
    data: {
      eventId,
      passCode,
      durationSeconds: durationMinutes * 60,
      remainingSeconds: durationMinutes * 60,
      status: "created",
      createdBy: admin.user.id,
    },
  });
  await auditLog(admin.user.id, "session.create", "Session", session.id, { eventId, passCode, durationMinutes });
  return NextResponse.json({ session }, { status: 201 });
}