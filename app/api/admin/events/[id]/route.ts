import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";
import { lockTeamsForEvent } from "@/lib/teams";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.name === "string") data.name = body.name.trim();
  if (typeof body.slug === "string" && body.slug.trim()) data.slug = slugify(body.slug);
  if (typeof body.category === "string") data.category = body.category.trim();
  if (typeof body.mode === "string") data.mode = body.mode.trim();
  if (typeof body.participationType === "string") data.participationType = body.participationType.trim();
  if (body.durationMinutes !== undefined) data.durationMinutes = Number(body.durationMinutes) || event.durationMinutes;
  if (typeof body.description === "string") data.description = body.description.trim();
  if (typeof body.rules === "string") data.rules = body.rules.trim();
  if (typeof body.instructions === "string") data.instructions = body.instructions.trim();
  if (body.prepDescription !== undefined) data.prepDescription = body.prepDescription ? String(body.prepDescription).trim() : null;
  if (body.venue !== undefined) data.venue = body.venue ? String(body.venue).trim() : null;
  if (body.registrationOpen !== undefined) data.registrationOpen = Boolean(body.registrationOpen);
  if (body.scheduleStart !== undefined) data.scheduleStart = body.scheduleStart ? new Date(body.scheduleStart) : null;
  if (body.scheduleEnd !== undefined) data.scheduleEnd = body.scheduleEnd ? new Date(body.scheduleEnd) : null;

  try {
    const updated = await prisma.event.update({ where: { id }, data });
    if (data.registrationOpen === false) await lockTeamsForEvent(id);
    await auditLog(admin.user.id, "event.update", "Event", id, data);
    return NextResponse.json({ event: updated });
  } catch (e: unknown) {
    if ((e as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Slug already in use" }, { status: 409 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  await prisma.event.delete({ where: { id } });
  await auditLog(admin.user.id, "event.delete", "Event", id, { name: event.name });
  return NextResponse.json({ deleted: true });
}