import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";
import { buildStartAnnouncement, writeStartAnnouncement } from "@/lib/session-start-announcement";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const session = await tx.session.findUnique({ where: { id }, include: { event: true } });
      if (!session) throw new Error("Session not found");
      if (session.status !== "created" && session.status !== "waiting") {
        throw new Error("Session cannot be started");
      }

      const live = await tx.session.findFirst({
        where: { eventId: session.eventId, status: "live", NOT: { id } },
      });
      if (live) throw new Error("Another session is already live for this event");

      const remaining = session.remainingSeconds > 0 ? session.remainingSeconds : session.durationSeconds;
      const updated = await tx.session.update({
        where: { id },
        data: {
          status: "live",
          startedAt: new Date(),
          pausedAt: null,
          remainingSeconds: remaining,
        },
      });
      await writeStartAnnouncement(tx, buildStartAnnouncement(id, session.event.slug, session.event.name));
      return updated;
    });

    await auditLog(admin.user.id, "session.start", "Session", id, {});
    return NextResponse.json({ session: result });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Start failed";
    const status = message === "Session not found" ? 404 : 409;
    return NextResponse.json({ error: message }, { status });
  }
}