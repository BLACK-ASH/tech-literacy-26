import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const seconds = Number(body.seconds);
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return NextResponse.json({ error: "seconds must be positive" }, { status: 400 });
  }
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (session.status === "ended") return NextResponse.json({ error: "Session ended" }, { status: 409 });

  const updated = await prisma.session.update({
    where: { id },
    data: { remainingSeconds: session.remainingSeconds + seconds },
  });
  await auditLog(admin.user.id, "session.extend", "Session", id, { seconds });
  return NextResponse.json({ session: updated });
}