import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  const teams = await prisma.team.findMany({
    where: eventId ? { eventId } : undefined,
    include: {
      event: { select: { id: true, name: true } },
      members: { include: { player: { select: { id: true, fullName: true, playerName: true, rollNumber: true } } } },
      invitations: { include: { invitee: { select: { id: true, playerName: true, rollNumber: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return NextResponse.json({ teams });
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const team = await prisma.team.findUnique({ where: { id } });
  if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });
  await prisma.team.delete({ where: { id } });
  await auditLog(admin.user.id, "team.delete", "Team", id, { name: team.name, eventId: team.eventId });
  return NextResponse.json({ deleted: true });
}