import type { Prisma } from "@prisma/client";

export type StartAnnouncement = { id: string; sessionId: string; message: string };

export function buildStartAnnouncement(
  sessionId: string,
  eventSlug: string,
  eventName: string,
): StartAnnouncement {
  return { id: `start:${sessionId}:${eventSlug}`, sessionId, message: `Session started for ${eventName}` };
}

export async function writeStartAnnouncement(
  tx: Pick<Prisma.TransactionClient, "sessionAnnouncement">,
  announcement: StartAnnouncement,
) {
  await tx.sessionAnnouncement.upsert({
    where: { id: announcement.id },
    create: announcement,
    update: {},
  });
}
