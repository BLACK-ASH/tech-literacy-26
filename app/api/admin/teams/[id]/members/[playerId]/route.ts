import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; playerId: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id, playerId } = await params;
  const member = await prisma.teamMember.findUnique({ where: { teamId_playerId: { teamId: id, playerId } } });
  if (!member) return NextResponse.json({ error: "Member not found" }, { status: 404 });
  await prisma.teamMember.delete({ where: { id: member.id } });
  await auditLog(admin.user.id, "team.member.remove", "TeamMember", member.id, { teamId: id, playerId });
  return NextResponse.json({ removed: true });
}