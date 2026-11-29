import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  if (!eventId) return NextResponse.json({ error: "eventId required" }, { status: 400 });
  const config = await prisma.scoringConfig.findUnique({ where: { eventId } });
  return NextResponse.json({ config });
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  if (!eventId) return NextResponse.json({ error: "eventId required" }, { status: 400 });

  const data: Record<string, unknown> = {};
  if (body.partialCreditMode !== undefined) data.partialCreditMode = String(body.partialCreditMode);
  if (body.penaltyPerFailure !== undefined) data.penaltyPerFailure = Number(body.penaltyPerFailure) || 0;
  if (body.quizNegativeMarking !== undefined) data.quizNegativeMarking = Number(body.quizNegativeMarking) || 0;
  if (body.typingWeights !== undefined) data.typingWeights = body.typingWeights;
  if (body.timeTieBreak !== undefined) data.timeTieBreak = String(body.timeTieBreak);
  if (body.leaderboardVisible !== undefined) data.leaderboardVisible = Boolean(body.leaderboardVisible);
  if (body.custom !== undefined) data.custom = body.custom;

  const config = await prisma.scoringConfig.upsert({
    where: { eventId },
    create: { eventId, ...data },
    update: data,
  });
  await auditLog(admin.user.id, "scoringConfig.update", "ScoringConfig", config.id, data);
  return NextResponse.json({ config });
}