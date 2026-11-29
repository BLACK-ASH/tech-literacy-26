import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";

export async function GET() {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { user, profile } = current;
  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      walkIn: user.walkIn,
    },
    profile,
  });
}

export async function PATCH(request: Request) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : current.profile.fullName;
  const playerName = typeof body.playerName === "string" ? body.playerName.trim() : current.profile.playerName;
  const year = typeof body.year === "string" ? body.year.trim() : current.profile.year;
  const rollNumber = typeof body.rollNumber === "string" ? body.rollNumber.trim() : current.profile.rollNumber;

  if (!fullName || !playerName || !year || !rollNumber) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  try {
    const updatedProfile = await prisma.playerProfile.update({
      where: { id: current.profile.id },
      data: { fullName, playerName, year, rollNumber },
    });
    await prisma.user.update({
      where: { id: current.user.id },
      data: { fullName, playerName, year, rollNumber, name: fullName },
    });
    return NextResponse.json({ profile: updatedProfile });
  } catch (e: unknown) {
    if ((e as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Roll number already in use" }, { status: 409 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}