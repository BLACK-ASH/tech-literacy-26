import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";
import { isCanonicalEventSlug } from "@/lib/event-seed-data";
import { lockTeamsForEvent } from "@/lib/teams";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event || !isCanonicalEventSlug(event.slug)) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.description === "string") data.description = body.description.trim();
  if (body.venue !== undefined) data.venue = body.venue ? String(body.venue).trim() : null;
  if (body.registrationOpen !== undefined) data.registrationOpen = Boolean(body.registrationOpen);
  if (body.scheduleStart !== undefined) data.scheduleStart = body.scheduleStart ? new Date(body.scheduleStart) : null;
  if (body.scheduleEnd !== undefined) data.scheduleEnd = body.scheduleEnd ? new Date(body.scheduleEnd) : null;

  try {
    const updated = await prisma.event.update({ where: { id }, data });
    if (data.registrationOpen === false) await lockTeamsForEvent(id);
    await auditLog(admin.user.id, "event.update", "Event", id, data);
    return NextResponse.json({ event: updated });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event || !isCanonicalEventSlug(event.slug)) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }
  return NextResponse.json(
    { error: "Event creation and deletion are disabled; the six canonical events are fixed" },
    { status: 405 },
  );
}
