import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const existing = await prisma.typingPassage.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Passage not found" }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.text === "string") data.text = body.text.trim();
  if (body.order !== undefined) data.order = Number(body.order) || 0;
  const updated = await prisma.typingPassage.update({ where: { id }, data });
  await auditLog(admin.user.id, "typingPassage.update", "TypingPassage", id, data);
  return NextResponse.json({ passage: updated });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const existing = await prisma.typingPassage.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Passage not found" }, { status: 404 });
  await prisma.typingPassage.delete({ where: { id } });
  await auditLog(admin.user.id, "typingPassage.delete", "TypingPassage", id, {});
  return NextResponse.json({ deleted: true });
}