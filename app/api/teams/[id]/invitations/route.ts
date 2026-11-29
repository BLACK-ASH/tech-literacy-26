import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const inviteeIdFromBody = typeof body.inviteeId === "string" ? body.inviteeId : "";
  const rollNumber = typeof body.rollNumber === "string" ? body.rollNumber.trim() : "";

  const team = await prisma.team.findUnique({ where: { id }, include: { members: true, event: true } });
  if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });
  if (team.leaderId !== current.profile.id) return NextResponse.json({ error: "Only leader can invite" }, { status: 403 });
  if (!team.event.registrationOpen) return NextResponse.json({ error: "Registration closed" }, { status: 403 });
  if (team.members.length >= 4) return NextResponse.json({ error: "Team is full" }, { status: 409 });

  let invitee = null;
  if (inviteeIdFromBody) {
    invitee = await prisma.playerProfile.findUnique({ where: { id: inviteeIdFromBody } });
  } else if (rollNumber) {
    invitee = await prisma.playerProfile.findUnique({ where: { rollNumber } });
  }
  if (!invitee) return NextResponse.json({ error: "Invitee not found" }, { status: 404 });

  const inviteeRegistration = await prisma.eventRegistration.findUnique({
    where: { eventId_playerId: { eventId: team.eventId, playerId: invitee.id } },
  });
  if (!inviteeRegistration || inviteeRegistration.status !== "active") {
    return NextResponse.json({ error: "Invitee must be registered for event" }, { status: 403 });
  }

  const alreadyMember = team.members.some((m) => m.playerId === invitee.id);
  if (alreadyMember) return NextResponse.json({ error: "Already a member" }, { status: 409 });

  const existingInvitation = await prisma.teamInvitation.findUnique({
    where: { teamId_inviteeId: { teamId: id, inviteeId: invitee.id } },
  });
  if (existingInvitation) {
    if (existingInvitation.status === "pending") {
      return NextResponse.json({ invitation: existingInvitation }, { status: 200 });
    }
    // Re-invite after rejection? create new not possible due unique; update status
    const updated = await prisma.teamInvitation.update({
      where: { id: existingInvitation.id },
      data: { status: "pending", respondedAt: null, createdAt: new Date() },
    });
    return NextResponse.json({ invitation: updated }, { status: 200 });
  }

  const invitation = await prisma.teamInvitation.create({
    data: { teamId: id, inviteeId: invitee.id, status: "pending" },
  });
  return NextResponse.json({ invitation }, { status: 201 });
}