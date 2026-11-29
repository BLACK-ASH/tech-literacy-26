import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  const registrations = await prisma.eventRegistration.findMany({
    where: eventId ? { eventId } : undefined,
    include: { event: { select: { id: true, name: true } }, player: { select: { id: true, fullName: true, playerName: true, rollNumber: true, year: true } } },
    orderBy: { registeredAt: "desc" },
    take: 500,
  });
  return NextResponse.json({ registrations });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  if (!eventId) return NextResponse.json({ error: "eventId required" }, { status: 400 });

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  let profile = null;
  if (typeof body.playerId === "string" && body.playerId) {
    profile = await prisma.playerProfile.findUnique({ where: { id: body.playerId } });
  } else if (typeof body.rollNumber === "string" && body.rollNumber.trim()) {
    const rollNumber = body.rollNumber.trim();
    profile = await prisma.playerProfile.findUnique({ where: { rollNumber } });
    if (!profile) {
      const fullName = typeof body.fullName === "string" && body.fullName.trim() ? body.fullName.trim() : rollNumber;
      const playerName = typeof body.playerName === "string" && body.playerName.trim() ? body.playerName.trim() : fullName;
      const year = typeof body.year === "string" ? body.year.trim() : "";
      let user = await prisma.user.findUnique({ where: { rollNumber } });
      if (!user) {
        const email = `${rollNumber.replace(/\s+/g, "").toLowerCase()}@walkin.local`;
        user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          user = await prisma.user.create({
            data: { name: fullName, email, fullName, playerName, year, rollNumber, role: "player", walkIn: true, emailVerified: true },
          });
        }
      }
      profile = await prisma.playerProfile.create({
        data: { userId: user.id, fullName, playerName, year, rollNumber },
      });
      await auditLog(admin.user.id, "player.walkin.create", "PlayerProfile", profile.id, { rollNumber });
    }
  }

  if (!profile) return NextResponse.json({ error: "Player not found" }, { status: 404 });

  const existing = await prisma.eventRegistration.findUnique({
    where: { eventId_playerId: { eventId, playerId: profile.id } },
  });
  if (existing?.status === "active") {
    return NextResponse.json({ registration: existing, reused: true }, { status: 200 });
  }
  if (existing?.status === "cancelled") {
    const reactivated = await prisma.eventRegistration.update({
      where: { id: existing.id },
      data: { status: "active", cancelledAt: null, registeredAt: new Date() },
    });
    await auditLog(admin.user.id, "registration.reactivate", "EventRegistration", reactivated.id, { eventId, playerId: profile.id });
    return NextResponse.json({ registration: reactivated }, { status: 200 });
  }

  const registration = await prisma.eventRegistration.create({
    data: { eventId, playerId: profile.id, status: "active" },
  });
  await auditLog(admin.user.id, "registration.create", "EventRegistration", registration.id, { eventId, playerId: profile.id });
  return NextResponse.json({ registration }, { status: 201 });
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const registration = await prisma.eventRegistration.findUnique({ where: { id } });
  if (!registration) return NextResponse.json({ error: "Registration not found" }, { status: 404 });
  await prisma.eventRegistration.delete({ where: { id } });
  await auditLog(admin.user.id, "registration.delete", "EventRegistration", id, { eventId: registration.eventId, playerId: registration.playerId });
  return NextResponse.json({ deleted: true });
}