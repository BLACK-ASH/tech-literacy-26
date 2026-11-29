import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";
import { computeRemaining } from "@/lib/sessions";
import { finalizeQuizSession } from "@/lib/quiz";
import { computeSessionResults } from "@/lib/results";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (session.status === "ended") return NextResponse.json({ error: "Session already ended" }, { status: 409 });

  const remaining = computeRemaining(session);
  const updated = await prisma.session.update({
    where: { id },
    data: {
      status: "ended",
      endedAt: new Date(),
      pausedAt: null,
      remainingSeconds: remaining,
    },
  });
  await finalizeQuizSession(id, "auto-stop");
  await computeSessionResults(id);
  await auditLog(admin.user.id, "session.stop", "Session", id, { remaining });
  return NextResponse.json({ session: updated });
}