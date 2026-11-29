import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  if (!eventId) return NextResponse.json({ error: "eventId required" }, { status: 400 });
  const questions = await prisma.quizQuestion.findMany({ where: { eventId }, orderBy: { order: "asc" } });
  return NextResponse.json({ questions });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!eventId || !text) return NextResponse.json({ error: "eventId and text required" }, { status: 400 });
  const question = await prisma.quizQuestion.create({
    data: {
      eventId,
      text,
      options: body.options ?? [],
      correctOption: typeof body.correctOption === "string" ? body.correctOption : "",
      points: Number(body.points) || 1,
      order: Number(body.order) || 0,
    },
  });
  await auditLog(admin.user.id, "quizQuestion.create", "QuizQuestion", question.id, { eventId });
  return NextResponse.json({ question }, { status: 201 });
}