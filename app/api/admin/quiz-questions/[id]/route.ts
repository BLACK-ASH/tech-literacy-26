import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const existing = await prisma.quizQuestion.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Question not found" }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.text === "string") data.text = body.text.trim();
  if (body.options !== undefined) data.options = body.options;
  if (typeof body.correctOption === "string") data.correctOption = body.correctOption;
  if (body.points !== undefined) data.points = Number(body.points) || existing.points;
  if (body.order !== undefined) data.order = Number(body.order) || 0;
  const updated = await prisma.quizQuestion.update({ where: { id }, data });
  await auditLog(admin.user.id, "quizQuestion.update", "QuizQuestion", id, data);
  return NextResponse.json({ question: updated });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const existing = await prisma.quizQuestion.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Question not found" }, { status: 404 });
  await prisma.quizQuestion.delete({ where: { id } });
  await auditLog(admin.user.id, "quizQuestion.delete", "QuizQuestion", id, {});
  return NextResponse.json({ deleted: true });
}