import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { teamRegistrationError } from "@/lib/teams";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (!event.registrationOpen) return NextResponse.json({ error: "Registration closed" }, { status: 403 });

  const [membership, invitation] = await Promise.all([
    prisma.teamMember.findFirst({
      where: { playerId: current.profile.id, team: { eventId: id } },
      select: { id: true },
    }),
    prisma.teamInvitation.findFirst({
      where: { inviteeId: current.profile.id, team: { eventId: id } },
      select: { id: true },
    }),
  ]);
  const registrationError = teamRegistrationError(event.participationType, Boolean(membership || invitation));
  if (registrationError) return NextResponse.json({ error: registrationError }, { status: 403 });

  const existing = await prisma.eventRegistration.findUnique({
    where: { eventId_playerId: { eventId: id, playerId: current.profile.id } },
  });
  if (existing?.status === "active") {
    return NextResponse.json({ error: "Already registered" }, { status: 409 });
  }
  if (existing?.status === "cancelled") {
    const reactivated = await prisma.eventRegistration.update({
      where: { id: existing.id },
      data: { status: "active", cancelledAt: null, registeredAt: new Date() },
    });
    return NextResponse.json({ registration: reactivated }, { status: 200 });
  }

  try {
    const registration = await prisma.eventRegistration.create({
      data: { eventId: id, playerId: current.profile.id, status: "active" },
    });
    return NextResponse.json({ registration }, { status: 201 });
  } catch (e: unknown) {
    if ((e as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Already registered" }, { status: 409 });
    }
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (!event.registrationOpen) return NextResponse.json({ error: "Registration closed" }, { status: 403 });

  const existing = await prisma.eventRegistration.findUnique({
    where: { eventId_playerId: { eventId: id, playerId: current.profile.id } },
  });
  if (!existing || existing.status !== "active") {
    return NextResponse.json({ error: "No active registration" }, { status: 404 });
  }

  const updated = await prisma.eventRegistration.update({
    where: { id: existing.id },
    data: { status: "cancelled", cancelledAt: new Date() },
  });
  return NextResponse.json({ registration: updated });
}