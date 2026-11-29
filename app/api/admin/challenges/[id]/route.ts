import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const challenge = await prisma.challenge.findUnique({ where: { id } });
  if (!challenge) return NextResponse.json({ error: "Challenge not found" }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.title === "string") data.title = body.title.trim();
  if (typeof body.description === "string") data.description = body.description.trim();
  if (typeof body.type === "string") data.type = body.type.trim();
  if (body.difficulty !== undefined) data.difficulty = body.difficulty ? String(body.difficulty) : null;
  if (body.points !== undefined) data.points = Number(body.points) || challenge.points;
  if (body.order !== undefined) data.order = Number(body.order) || 0;
  if (body.languageConfig !== undefined) data.languageConfig = body.languageConfig;
  if (body.content !== undefined) data.content = body.content;

  const updated = await prisma.challenge.update({ where: { id }, data });
  await auditLog(admin.user.id, "challenge.update", "Challenge", id, data);
  return NextResponse.json({ challenge: updated });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const challenge = await prisma.challenge.findUnique({ where: { id } });
  if (!challenge) return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
  await prisma.challenge.delete({ where: { id } });
  await auditLog(admin.user.id, "challenge.delete", "Challenge", id, { title: challenge.title });
  return NextResponse.json({ deleted: true });
}