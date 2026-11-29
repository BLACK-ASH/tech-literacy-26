import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { auditLog } from "@/lib/admin";
import { finalizeParticipantQuiz } from "@/lib/quiz";
import { exitSchema, validationError } from "@/lib/validation";
import { canParticipantAct } from "@/lib/participants";
import { rateLimitOrResponse } from "@/lib/rate-limit-response";

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;
  const body = await request.json().catch(() => ({}));
  if (body.confirmation !== "EXIT") {
    return NextResponse.json({ error: "Type EXIT to confirm" }, { status: 400 });
  }
  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  if (!canParticipantAct(participant.status)) return NextResponse.json({ error: "Participation ended" }, { status: 409 });
  const limited = rateLimitOrResponse(current.profile.id, "exit");
  if (limited) return limited;

  const parsed = exitSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(validationError(parsed.error), { status: 400 });
  const drafts = parsed.data.drafts || [];
  for (const draft of drafts) {
    if (typeof draft?.scope !== "string" || !draft.scope) continue;
    await prisma.participantDraft.upsert({
      where: { sessionId_participantId_scope: { sessionId, participantId: participant.id, scope: draft.scope } },
      create: { sessionId, participantId: participant.id, scope: draft.scope, data: draft.data ?? {} },
      update: { data: draft.data ?? {} },
    });
  }

  const updated = await prisma.sessionParticipant.update({
    where: { id: participant.id },
    data: { status: "finished", terminatedReason: "voluntary-exit", leftAt: new Date() },
  });
  await finalizeParticipantQuiz(sessionId, participant.id, "voluntary-exit");
  await auditLog(current.user.id, "session.exit", "SessionParticipant", participant.id, { drafts: drafts.map((d) => d.scope) });
  return NextResponse.json({ participant: updated });
}
