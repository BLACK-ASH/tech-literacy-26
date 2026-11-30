import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { TEAM_MAX_SIZE } from "@/lib/teams";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const invitation = await prisma.teamInvitation.findUnique({
    where: { id },
    include: { team: { include: { members: true, event: true } } },
  });
  if (!invitation) return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  if (invitation.inviteeId !== current.profile.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (invitation.status === "accepted") {
    return NextResponse.json({ invitation, alreadyAccepted: true });
  }
  if (invitation.status !== "pending") {
    return NextResponse.json({ error: "Invitation not pending" }, { status: 409 });
  }
  if (!invitation.team.event.registrationOpen) {
    return NextResponse.json({ error: "Registration closed" }, { status: 403 });
  }
  if (invitation.team.members.length >= TEAM_MAX_SIZE) {
    return NextResponse.json({ error: "Team is full" }, { status: 409 });
  }

  // If already in another team for same event, reject? prevent
  const existingMembership = await prisma.teamMember.findFirst({
    where: { playerId: current.profile.id, team: { eventId: invitation.team.eventId } },
  });
  if (existingMembership) {
    return NextResponse.json({ error: "Already in a team for this event" }, { status: 409 });
  }

  await prisma.$transaction([
    prisma.teamMember.create({ data: { teamId: invitation.teamId, playerId: current.profile.id } }),
    prisma.teamInvitation.update({
      where: { id },
      data: { status: "accepted", respondedAt: new Date() },
    }),
  ]);

  const updated = await prisma.teamInvitation.findUnique({ where: { id } });
  return NextResponse.json({ invitation: updated });
}