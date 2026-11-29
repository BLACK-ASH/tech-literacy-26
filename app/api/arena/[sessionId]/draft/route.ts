import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { enforceReconnectWindow } from "@/lib/reconnect";
import { draftSchema, validationError } from "@/lib/validation";
import { canParticipantAct } from "@/lib/participants";
import { rateLimitOrResponse } from "@/lib/rate-limit-response";

type Ctx = { params: Promise<{ sessionId: string }> };

async function participantFor(sessionId: string) {
  const current = await getCurrentPlayer();
  if (!current) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return { error: NextResponse.json({ error: "Not a participant" }, { status: 403 }) };
  return { participant, current };
}

export async function GET(request: Request, { params }: Ctx) {
  const { sessionId } = await params;
  const ctx = await participantFor(sessionId);
  if (ctx.error) return ctx.error;
  const scope = new URL(request.url).searchParams.get("scope");
  if (!scope) return NextResponse.json({ error: "scope required" }, { status: 400 });
  await enforceReconnectWindow(ctx.participant!.id);
  const participant = await prisma.sessionParticipant.findUnique({ where: { id: ctx.participant!.id } });
  const draft = await prisma.participantDraft.findUnique({
    where: { sessionId_participantId_scope: { sessionId, participantId: participant!.id, scope } },
  });
  return NextResponse.json({ data: draft?.data ?? null, participant });
}

export async function POST(request: Request, { params }: Ctx) {
  const { sessionId } = await params;
  const ctx = await participantFor(sessionId);
  if (ctx.error) return ctx.error;
  const participant = ctx.participant!;
  const current = ctx.current!;
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (session?.status !== "live" || !canParticipantAct(participant.status)) {
    return NextResponse.json({ error: "Session is not live" }, { status: 409 });
  }
  const limited = rateLimitOrResponse(current.profile.id, "draft");
  if (limited) return limited;
  const parsed = draftSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json(validationError(parsed.error), { status: 400 });
  const { scope, data } = parsed.data;

  const draft = await prisma.participantDraft.upsert({
    where: { sessionId_participantId_scope: { sessionId, participantId: participant.id, scope } },
    create: { sessionId, participantId: participant.id, scope, data: data ?? {} },
    update: { data: data ?? {} },
  });
  await prisma.sessionParticipant.update({ where: { id: participant.id }, data: { lastSeenAt: new Date() } });
  return NextResponse.json({ saved: true, updatedAt: draft.updatedAt });
}
