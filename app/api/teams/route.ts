import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { isTeamEvent, TEAM_MAX_SIZE, uniquePlayerIds } from "@/lib/teams";

export async function GET(request: Request) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  if (!eventId) return NextResponse.json({ error: "eventId required" }, { status: 400 });

  const teams = await prisma.team.findMany({
    where: { eventId },
    include: {
      members: { include: { player: true } },
      invitations: { include: { invitee: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ teams });
}

export async function POST(request: Request) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const inviteeIds = Array.isArray(body.inviteeIds)
    ? uniquePlayerIds(body.inviteeIds.filter((id: unknown): id is string => typeof id === "string"))
    : [];
  if (!eventId || !name) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  if (!phone) return NextResponse.json({ error: "Phone number required" }, { status: 400 });

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (!event.registrationOpen) return NextResponse.json({ error: "Registration closed" }, { status: 403 });
  if (!isTeamEvent(event.participationType)) {
    return NextResponse.json({ error: "Teams are only available for team events" }, { status: 403 });
  }

  const existingTeam = await prisma.teamMember.findFirst({
    where: { playerId: current.profile.id, team: { eventId } },
  });
  if (existingTeam) {
    return NextResponse.json({ error: "Already in a team for this event" }, { status: 409 });
  }

  const invitees = inviteeIds.filter((id) => id !== current.profile.id);
  if (invitees.length + 1 > TEAM_MAX_SIZE) {
    return NextResponse.json({ error: "Team is full" }, { status: 409 });
  }
  if (invitees.length > 0) {
    const found = await prisma.playerProfile.count({ where: { id: { in: invitees } } });
    if (found !== invitees.length) return NextResponse.json({ error: "Invitee not found" }, { status: 404 });
  }

  const team = await prisma.$transaction(async (tx) => {
    await tx.eventRegistration.upsert({
      where: { eventId_playerId: { eventId, playerId: current.profile.id } },
      update: { status: "active", cancelledAt: null, registeredAt: new Date() },
      create: { eventId, playerId: current.profile.id, status: "active" },
    });
    const created = await tx.team.create({
      data: {
        eventId,
        name,
        phone,
        leaderId: current.profile.id,
        members: { create: { playerId: current.profile.id } },
      },
      include: { members: { include: { player: true } } },
    });
    if (invitees.length > 0) {
      await tx.teamInvitation.createMany({
        data: invitees.map((inviteeId) => ({ teamId: created.id, inviteeId, status: "pending" })),
      });
    }
    return created;
  });
  return NextResponse.json({ team }, { status: 201 });
}