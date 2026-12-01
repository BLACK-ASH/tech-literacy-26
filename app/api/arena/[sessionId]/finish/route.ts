import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { auditLog } from "@/lib/admin";
import { finalizeParticipantQuiz } from "@/lib/quiz";
import { computeSessionResults } from "@/lib/results";
import { completionStatus } from "@/lib/arena-completion";
import { canParticipantAct } from "@/lib/participants";
import { rateLimitOrResponse } from "@/lib/rate-limit-response";

export async function POST(_request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;

  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  if (!canParticipantAct(participant.status)) {
    return NextResponse.json({ error: "Participation ended" }, { status: 409 });
  }
  const limited = rateLimitOrResponse(current.profile.id, "finish");
  if (limited) return limited;

  const completion = await completionStatus(sessionId, participant.id);
  if (!completion.ready) {
    return NextResponse.json(
      { error: "Complete all arena work before finishing.", missing: completion.missing },
      { status: 409 },
    );
  }

  await finalizeParticipantQuiz(sessionId, participant.id, "completed");
  await prisma.sessionParticipant.update({
    where: { id: participant.id },
    data: { status: "finished", terminatedReason: "completed", leftAt: new Date() },
  });
  const rows = await computeSessionResults(sessionId, { participantId: participant.id });
  const row = rows.find((entry) => entry.participantId === participant.id);
  await auditLog(current.user.id, "session.finish", "SessionParticipant", participant.id, { sessionId });

  return NextResponse.json({ ok: true, totalScore: row?.totalScore ?? 0, rank: row?.rank ?? null });
}
