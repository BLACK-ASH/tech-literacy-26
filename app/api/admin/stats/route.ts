import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [players, events, registrations, teams, sessions, pendingResults, auditLogs] = await Promise.all([
    prisma.playerProfile.count(),
    prisma.event.count(),
    prisma.eventRegistration.count({ where: { status: "active" } }),
    prisma.team.count(),
    prisma.session.count(),
    prisma.result.count({ where: { status: "pending" } }),
    prisma.auditLog.count(),
  ]);

  return NextResponse.json({ stats: { players, events, registrations, teams, sessions, pendingResults, auditLogs } });
}