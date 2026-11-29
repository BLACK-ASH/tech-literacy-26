import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { auditLog } from "@/lib/admin";
import { finalizeParticipantQuiz } from "@/lib/quiz";
import { incidentSchema, validationError } from "@/lib/validation";
import { canParticipantAct } from "@/lib/participants";
import { rateLimitOrResponse } from "@/lib/rate-limit-response";

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;
  const parsed = incidentSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json(validationError(parsed.error), { status: 400 });
  const type = parsed.data.type;
  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  if (!canParticipantAct(participant.status)) {
    return NextResponse.json({ terminated: true, warningsCount: participant.warningsCount });
  }
  const limited = rateLimitOrResponse(current.profile.id, "incident");
  if (limited) return limited;

  const warningsCount = participant.warningsCount + 1;
  const terminated = type === "grace-expired" || warningsCount >= 3;
  const updated = await prisma.sessionParticipant.update({
    where: { id: participant.id },
    data: {
      warningsCount,
      status: terminated ? "terminated" : "active",
      terminatedReason: terminated ? (type === "grace-expired" ? "grace-timeout" : "anti-cheat") : null,
      leftAt: terminated ? new Date() : null,
    },
  });
  if (terminated) await finalizeParticipantQuiz(sessionId, participant.id, "auto-terminate");
  await auditLog(current.user.id, "anticheat.incident", "SessionParticipant", participant.id, { type, warningsCount, terminated });
  return NextResponse.json({
    level: terminated ? "terminated" : warningsCount === 1 ? "warning" : "final-warning",
    warningsCount,
    terminated,
    participant: updated,
  });
}
