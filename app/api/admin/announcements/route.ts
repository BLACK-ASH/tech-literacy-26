import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  const announcements = await prisma.announcement.findMany({
    where: eventId ? { eventId } : undefined,
    orderBy: { publishedAt: "desc" },
    take: 200,
  });
  return NextResponse.json({ announcements });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const bodyText = typeof body.body === "string" ? body.body.trim() : "";
  if (!title || !bodyText) return NextResponse.json({ error: "title and body required" }, { status: 400 });
  const scope = typeof body.scope === "string" ? body.scope : (body.eventId ? "event" : "global");
  const announcement = await prisma.announcement.create({
    data: {
      scope,
      eventId: typeof body.eventId === "string" ? body.eventId : null,
      title,
      body: bodyText,
      authorId: admin.user.id,
    },
  });
  await auditLog(admin.user.id, "announcement.create", "Announcement", announcement.id, { scope, eventId: announcement.eventId });
  return NextResponse.json({ announcement }, { status: 201 });
}