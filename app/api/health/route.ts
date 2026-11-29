import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  let db = "down";
  let judge0 = "down";
  try {
    await prisma.$queryRaw`SELECT 1`;
    db = "up";
  } catch {
    // reported below
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${process.env.JUDGE0_URL || "http://localhost:2358"}/languages`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    judge0 = res.ok ? "up" : "down";
  } catch {
    // reported below
  }
  const healthy = db === "up";
  return NextResponse.json(
    { status: healthy ? "ok" : "degraded", db, judge0, time: new Date().toISOString() },
    { status: healthy ? 200 : 503 },
  );
}
