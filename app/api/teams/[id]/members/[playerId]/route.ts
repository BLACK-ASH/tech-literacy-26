import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; playerId: string }> }) {
  const { id, playerId } = await params;
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const team = await prisma.team.findUnique({ where: { id }, include: { event: true } });
  if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });
  if (team.leaderId !== current.profile.id) return NextResponse.json({ error: "Only leader can remove members" }, { status: 403 });
  if (!team.event.registrationOpen) return NextResponse.json({ error: "Registration closed" }, { status: 403 });
  if (playerId === team.leaderId) return NextResponse.json({ error: "Cannot remove team leader" }, { status: 400 });

  const member = await prisma.teamMember.findUnique({
    where: { teamId_playerId: { teamId: id, playerId } },
  });
  if (!member) return NextResponse.json({ error: "Member not found" }, { status: 404 });

  await prisma.teamMember.delete({ where: { id: member.id } });
  return NextResponse.json({ removed: true });
}