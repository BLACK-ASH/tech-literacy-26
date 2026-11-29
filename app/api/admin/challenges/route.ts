import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  if (!eventId) return NextResponse.json({ error: "eventId required" }, { status: 400 });
  const challenges = await prisma.challenge.findMany({
    where: { eventId },
    include: { testCases: { orderBy: { order: "asc" } } },
    orderBy: { order: "asc" },
  });
  return NextResponse.json({ challenges });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const type = typeof body.type === "string" ? body.type.trim() : "code";
  if (!eventId || !title) return NextResponse.json({ error: "eventId and title required" }, { status: 400 });

  const challenge = await prisma.challenge.create({
    data: {
      eventId,
      type,
      title,
      description,
      difficulty: typeof body.difficulty === "string" ? body.difficulty : null,
      points: Number(body.points) || 100,
      order: Number(body.order) || 0,
      languageConfig: body.languageConfig ?? null,
      content: body.content ?? {},
      testCases: Array.isArray(body.testCases)
        ? {
            create: body.testCases.map((tc: Record<string, unknown>, index: number) => ({
              kind: typeof tc.kind === "string" ? tc.kind : "public",
              input: String(tc.input ?? ""),
              expectedOutput: String(tc.expectedOutput ?? ""),
              weight: Number(tc.weight) || 1,
              order: Number(tc.order) || index,
            })),
          }
        : undefined,
    },
    include: { testCases: true },
  });
  await auditLog(admin.user.id, "challenge.create", "Challenge", challenge.id, { eventId, title, type });
  return NextResponse.json({ challenge }, { status: 201 });
}