import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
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

// GET-only monitor: writes go through the dedicated participants route or server actions.
// Next.js answers unhandled methods (PATCH/DELETE/etc.) with HTTP 405.