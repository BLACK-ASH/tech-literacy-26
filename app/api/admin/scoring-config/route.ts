import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";
import { scoringConfigSchema, validationError } from "@/lib/validation";
import { Prisma } from "@prisma/client";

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
  const parsed = scoringConfigSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json(validationError(parsed.error), { status: 400 });
  const { eventId, custom, ...fields } = parsed.data;
  const data = { ...fields, custom: custom as Prisma.InputJsonValue | undefined };

  const config = await prisma.scoringConfig.upsert({
    where: { eventId },
    create: { eventId, ...data },
    update: data,
  });
  await auditLog(admin.user.id, "scoringConfig.update", "ScoringConfig", config.id, data);
  return NextResponse.json({ config });
}