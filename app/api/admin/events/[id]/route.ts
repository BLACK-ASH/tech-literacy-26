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
  if (body.registrationOpen === undefined) {
    return NextResponse.json({ error: "Only registrationOpen may be updated" }, { status: 400 });
  }
  const data = { registrationOpen: Boolean(body.registrationOpen) };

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
    { error: "Event creation and deletion are disabled; the seven canonical events are fixed" },
    { status: 405 },
  );
}
