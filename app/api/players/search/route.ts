import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { searchPlayersByName } from "@/lib/teams";

export async function GET(request: Request) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = new URL(request.url).searchParams.get("q") ?? "";
  const players = await prisma.playerProfile.findMany({
    select: { id: true, playerName: true, rollNumber: true, year: true },
    orderBy: { playerName: "asc" },
  });

  return NextResponse.json({ players: searchPlayersByName(players, q) });
}
