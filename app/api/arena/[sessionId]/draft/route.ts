import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { enforceReconnectWindow } from "@/lib/reconnect";

type Ctx = { params: Promise<{ sessionId: string }> };

async function participantFor(sessionId: string) {
  const current = await getCurrentPlayer();
  if (!current) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return { error: NextResponse.json({ error: "Not a participant" }, { status: 403 }) };
  return { participant };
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
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (session?.status !== "live" || participant.status === "terminated") {
    return NextResponse.json({ error: "Session is not live" }, { status: 409 });
  }
  const body = await request.json().catch(() => ({}));
  const scope = typeof body.scope === "string" && body.scope ? body.scope : "";
  if (!scope) return NextResponse.json({ error: "scope required" }, { status: 400 });

  const draft = await prisma.participantDraft.upsert({
    where: { sessionId_participantId_scope: { sessionId, participantId: participant.id, scope } },
    create: { sessionId, participantId: participant.id, scope, data: body.data ?? {} },
    update: { data: body.data ?? {} },
  });
  await prisma.sessionParticipant.update({ where: { id: participant.id }, data: { lastSeenAt: new Date() } });
  return NextResponse.json({ saved: true, updatedAt: draft.updatedAt });
}
