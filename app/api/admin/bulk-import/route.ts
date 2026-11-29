import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const type = typeof body.type === "string" ? body.type : "";
  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  const items = Array.isArray(body.items) ? body.items : [];
  if (!type || !eventId || items.length === 0) {
    return NextResponse.json({ error: "type, eventId, and items required" }, { status: 400 });
  }

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  let created = 0;
  if (type === "challenges") {
    for (const item of items) {
      const title = typeof item.title === "string" ? item.title.trim() : "";
      if (!title) continue;
      await prisma.challenge.create({
        data: {
          eventId,
          type: typeof item.type === "string" ? item.type : "code",
          title,
          description: typeof item.description === "string" ? item.description : "",
          difficulty: typeof item.difficulty === "string" ? item.difficulty : null,
          points: Number(item.points) || 100,
          order: Number(item.order) || 0,
          content: item.content ?? {},
          testCases: Array.isArray(item.testCases)
            ? {
                create: item.testCases.map((tc: Record<string, unknown>, index: number) => ({
                  kind: typeof tc.kind === "string" ? tc.kind : "public",
                  input: String(tc.input ?? ""),
                  expectedOutput: String(tc.expectedOutput ?? ""),
                  weight: Number(tc.weight) || 1,
                  order: Number(tc.order) || index,
                })),
              }
            : undefined,
        },
      });
      created++;
    }
  } else if (type === "quizQuestions") {
    for (const item of items) {
      const text = typeof item.text === "string" ? item.text.trim() : "";
      if (!text) continue;
      await prisma.quizQuestion.create({
        data: {
          eventId,
          text,
          options: item.options ?? [],
          correctOption: typeof item.correctOption === "string" ? item.correctOption : "",
          points: Number(item.points) || 1,
          order: Number(item.order) || 0,
        },
      });
      created++;
    }
  } else if (type === "typingPassages") {
    for (const item of items) {
      const text = typeof item.text === "string" ? item.text.trim() : "";
      if (!text) continue;
      await prisma.typingPassage.create({
        data: { eventId, text, order: Number(item.order) || 0 },
      });
      created++;
    }
  } else {
    return NextResponse.json({ error: "Unsupported type" }, { status: 400 });
  }

  await auditLog(admin.user.id, "bulkImport", type, eventId, { count: created });
  return NextResponse.json({ created }, { status: 201 });
}