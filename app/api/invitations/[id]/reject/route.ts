import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const invitation = await prisma.teamInvitation.findUnique({ where: { id } });
  if (!invitation) return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  if (invitation.inviteeId !== current.profile.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (invitation.status === "rejected") return NextResponse.json({ invitation, alreadyRejected: true });
  if (invitation.status !== "pending") return NextResponse.json({ error: "Invitation not pending" }, { status: 409 });

  const updated = await prisma.teamInvitation.update({
    where: { id },
    data: { status: "rejected", respondedAt: new Date() },
  });
  return NextResponse.json({ invitation: updated });
}