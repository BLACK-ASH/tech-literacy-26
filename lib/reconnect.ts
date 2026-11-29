import { prisma } from "./db";

const RECONNECT_WINDOW_MS = 5 * 60 * 1000;

export async function enforceReconnectWindow(participantId: string) {
  const participant = await prisma.sessionParticipant.findUnique({ where: { id: participantId } });
  if (!participant || !["active", "joined"].includes(participant.status) || !participant.lastSeenAt) return false;
  if (Date.now() - participant.lastSeenAt.getTime() < RECONNECT_WINDOW_MS) return false;
  await prisma.sessionParticipant.update({
    where: { id: participantId },
    data: { status: "terminated", terminatedReason: "reconnect-timeout", leftAt: new Date() },
  });
  return true;
}
