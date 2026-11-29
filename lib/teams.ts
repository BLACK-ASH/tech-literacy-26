import { prisma } from "./db";

export async function lockTeamsForEvent(eventId: string) {
  const teams = await prisma.team.findMany({
    where: { eventId, status: "open" },
    include: { members: true },
  });
  for (const team of teams) {
    await prisma.team.update({
      where: { id: team.id },
      data: { status: team.members.length >= 2 ? "locked" : "invalid" },
    });
  }
}
