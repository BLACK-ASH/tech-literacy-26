import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";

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
  if (!eventId || !name) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (!event.registrationOpen) return NextResponse.json({ error: "Registration closed" }, { status: 403 });

  const registration = await prisma.eventRegistration.findUnique({
    where: { eventId_playerId: { eventId, playerId: current.profile.id } },
  });
  if (!registration || registration.status !== "active") {
    return NextResponse.json({ error: "Must be registered for event" }, { status: 403 });
  }

  const existingTeam = await prisma.teamMember.findFirst({
    where: { playerId: current.profile.id, team: { eventId } },
  });
  if (existingTeam) {
    return NextResponse.json({ error: "Already in a team for this event" }, { status: 409 });
  }

  const team = await prisma.team.create({
    data: {
      eventId,
      name,
      leaderId: current.profile.id,
      members: { create: { playerId: current.profile.id } },
    },
    include: { members: { include: { player: true } } },
  });
  return NextResponse.json({ team }, { status: 201 });
}