import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";
import { getAdminSessionMonitor } from "@/lib/admin-session-monitor";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const payload = await getAdminSessionMonitor(id);
    return NextResponse.json(payload);
  } catch (error) {
    if ((error as Error & { statusCode?: number }).statusCode === 404) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }
    throw error;
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (body.durationMinutes !== undefined && (session.status === "created" || session.status === "waiting")) {
    const seconds = Number(body.durationMinutes) * 60;
    if (seconds > 0) {
      data.durationSeconds = seconds;
      data.remainingSeconds = seconds;
    }
  }
  const updated = await prisma.session.update({ where: { id }, data });
  await auditLog(admin.user.id, "session.update", "Session", id, data);
  return NextResponse.json({ session: updated });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (session.status === "live") return NextResponse.json({ error: "Cannot delete live session" }, { status: 409 });
  await prisma.session.delete({ where: { id } });
  await auditLog(admin.user.id, "session.delete", "Session", id, { passCode: session.passCode });
  return NextResponse.json({ deleted: true });
}