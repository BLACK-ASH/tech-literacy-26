import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim() || "";
  const players = await prisma.playerProfile.findMany({
    where: q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" } },
            { playerName: { contains: q, mode: "insensitive" } },
            { rollNumber: { contains: q, mode: "insensitive" } },
            { year: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: { user: { select: { email: true, role: true, walkIn: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ players });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const playerName = typeof body.playerName === "string" ? body.playerName.trim() : fullName;
  const year = typeof body.year === "string" ? body.year.trim() : "";
  const rollNumber = typeof body.rollNumber === "string" ? body.rollNumber.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const walkIn = body.walkIn !== false;

  if (!fullName || !rollNumber) {
    return NextResponse.json({ error: "fullName and rollNumber required" }, { status: 400 });
  }

  const existingProfile = await prisma.playerProfile.findUnique({ where: { rollNumber } });
  if (existingProfile) {
    await auditLog(admin.user.id, "player.walkin.reuse", "PlayerProfile", existingProfile.id, { rollNumber });
    return NextResponse.json({ player: existingProfile, reused: true }, { status: 200 });
  }

  // Find or create user by roll number/email.
  let user = await prisma.user.findUnique({ where: { rollNumber } });
  if (!user) {
    const userEmail = email || `${rollNumber.replace(/\s+/g, "").toLowerCase()}@walkin.local`;
    user = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: fullName,
          email: userEmail,
          fullName,
          playerName,
          year,
          rollNumber,
          role: "player",
          walkIn,
          emailVerified: true,
        },
      });
    }
  }

  const profile = await prisma.playerProfile.create({
    data: {
      userId: user.id,
      fullName,
      playerName,
      year,
      rollNumber,
    },
  });

  await auditLog(admin.user.id, "player.create", "PlayerProfile", profile.id, { rollNumber, walkIn });
  return NextResponse.json({ player: profile, user, reused: false }, { status: 201 });
}