import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const result = await prisma.result.findUnique({ where: { id } });
  if (!result) return NextResponse.json({ error: "Result not found" }, { status: 404 });

  const totalScore = body.totalScore === undefined ? result.totalScore : Number(body.totalScore);
  if (!Number.isFinite(totalScore) || totalScore < 0) {
    return NextResponse.json({ error: "Invalid score" }, { status: 400 });
  }
  const status = body.status === undefined ? result.status : body.status;
  if (!["pending", "reviewed", "published"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const updated = await prisma.result.update({
    where: { id },
    data: {
      totalScore: Math.round(totalScore),
      remarks: body.remarks === undefined ? result.remarks : (body.remarks ? String(body.remarks) : null),
      status,
      reviewedBy: status === "pending" ? null : admin.user.id,
      reviewedAt: status === "pending" ? null : new Date(),
      publishedAt: status === "published" ? new Date() : null,
    },
  });
  await auditLog(admin.user.id, "result.update", "Result", id, { totalScore: updated.totalScore, status });
  return NextResponse.json({ result: updated });
}
