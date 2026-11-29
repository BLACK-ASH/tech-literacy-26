import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { auditLog } from "@/lib/admin";
import { finalizeParticipantQuiz } from "@/lib/quiz";

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;
  const body = await request.json().catch(() => ({}));
  const type = typeof body.type === "string" ? body.type : "visibility";
  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  if (participant.status === "terminated") {
    return NextResponse.json({ terminated: true, warningsCount: participant.warningsCount });
  }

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
