import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const body = await request.json().catch(() => ({}));

  const profile = await prisma.playerProfile.findUnique({ where: { id } });
  if (!profile) return NextResponse.json({ error: "Player not found" }, { status: 404 });

  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : profile.fullName;
  const playerName = typeof body.playerName === "string" ? body.playerName.trim() : profile.playerName;
  const year = typeof body.year === "string" ? body.year.trim() : profile.year;
  const rollNumber = typeof body.rollNumber === "string" ? body.rollNumber.trim() : profile.rollNumber;

  if (!fullName || !playerName || !year || !rollNumber) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  try {
    const updated = await prisma.playerProfile.update({
      where: { id },
      data: { fullName, playerName, year, rollNumber },
    });
    await prisma.user.update({
      where: { id: profile.userId },
      data: { fullName, playerName, year, rollNumber, name: fullName },
    });
    await auditLog(admin.user.id, "player.update", "PlayerProfile", id, { fullName, playerName, year, rollNumber });
    return NextResponse.json({ player: updated });
  } catch (e: unknown) {
    if ((e as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Roll number already in use" }, { status: 409 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;

  const profile = await prisma.playerProfile.findUnique({ where: { id } });
  if (!profile) return NextResponse.json({ error: "Player not found" }, { status: 404 });

  // Cascade registrations/teams handled by Prisma onDelete Cascade for profile.
  await prisma.playerProfile.delete({ where: { id } });
  await prisma.user.delete({ where: { id: profile.userId } }).catch(() => undefined);
  await auditLog(admin.user.id, "player.delete", "PlayerProfile", id, { rollNumber: profile.rollNumber });
  return NextResponse.json({ deleted: true });
}