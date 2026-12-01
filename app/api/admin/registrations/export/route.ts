import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { toCsv } from "@/lib/csv";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const eventId = new URL(request.url).searchParams.get("eventId");
  const registrations = await prisma.eventRegistration.findMany({
    where: eventId ? { eventId } : undefined,
    include: {
      event: { select: { name: true } },
      player: { select: { playerName: true, fullName: true, rollNumber: true, user: { select: { email: true } } } },
    },
    orderBy: { registeredAt: "desc" },
  });

  const csv = toCsv(
    ["Player", "Full Name", "Roll Number", "Email", "Event", "Status", "Registered At"],
    registrations.map((registration) => [
      registration.player.playerName || registration.player.fullName,
      registration.player.fullName,
      registration.player.rollNumber,
      registration.player.user.email,
      registration.event.name,
      registration.status,
      registration.registeredAt.toISOString(),
    ]),
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="registrations-${eventId || "all"}.csv"`,
    },
  });
}
