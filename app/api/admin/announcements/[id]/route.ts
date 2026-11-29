import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const existing = await prisma.announcement.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Announcement not found" }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.title === "string") data.title = body.title.trim();
  if (typeof body.body === "string") data.body = body.body.trim();
  if (typeof body.scope === "string") data.scope = body.scope;
  if (body.eventId !== undefined) data.eventId = body.eventId ? String(body.eventId) : null;
  const updated = await prisma.announcement.update({ where: { id }, data });
  await auditLog(admin.user.id, "announcement.update", "Announcement", id, data);
  return NextResponse.json({ announcement: updated });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const existing = await prisma.announcement.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Announcement not found" }, { status: 404 });
  await prisma.announcement.delete({ where: { id } });
  await auditLog(admin.user.id, "announcement.delete", "Announcement", id, {});
  return NextResponse.json({ deleted: true });
}