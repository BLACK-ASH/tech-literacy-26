import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const events = await prisma.event.findMany({
    include: { _count: { select: { registrations: true, teams: true, sessions: true, challenges: true } } },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => ({}));

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "General";
  const mode = typeof body.mode === "string" ? body.mode.trim() : "online";
  const participationType = typeof body.participationType === "string" ? body.participationType.trim() : "individual";
  const durationMinutes = Number(body.durationMinutes) || 60;
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const rules = typeof body.rules === "string" ? body.rules.trim() : "";
  const instructions = typeof body.instructions === "string" ? body.instructions.trim() : "";
  const prepDescription = typeof body.prepDescription === "string" ? body.prepDescription.trim() : null;
  const venue = typeof body.venue === "string" ? body.venue.trim() : null;
  const registrationOpen = body.registrationOpen !== false;
  const slug = typeof body.slug === "string" && body.slug.trim() ? slugify(body.slug) : slugify(name);

  if (!name || !description) {
    return NextResponse.json({ error: "name and description required" }, { status: 400 });
  }

  try {
    const event = await prisma.event.create({
      data: {
        slug,
        name,
        category,
        mode,
        participationType,
        durationMinutes,
        description,
        rules,
        instructions,
        prepDescription,
        venue,
        registrationOpen,
        scheduleStart: body.scheduleStart ? new Date(body.scheduleStart) : null,
        scheduleEnd: body.scheduleEnd ? new Date(body.scheduleEnd) : null,
      },
    });
    await auditLog(admin.user.id, "event.create", "Event", event.id, { name, slug });
    return NextResponse.json({ event }, { status: 201 });
  } catch (e: unknown) {
    if ((e as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Slug already in use" }, { status: 409 });
    }
    return NextResponse.json({ error: "Create failed" }, { status: 500 });
  }
}