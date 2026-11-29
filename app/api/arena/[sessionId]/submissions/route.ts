import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";

export async function GET(_request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;

  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

  const isAdmin = current.user.role === "admin";
  const where = isAdmin
    ? { sessionId }
    : {
        sessionId,
        participant: { playerId: current.profile.id },
      };

  const submissions = await prisma.submission.findMany({
    where,
    include: { challenge: { select: { title: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const safe = submissions.map((s) => ({
    id: s.id,
    challengeId: s.challengeId,
    challengeTitle: s.challenge.title,
    languageId: s.languageId,
    kind: s.kind,
    status: s.status,
    passedTests: s.passedTests,
    totalTests: s.totalTests,
    scoreDelta: s.scoreDelta,
    errorMessage: s.errorMessage,
    createdAt: s.createdAt,
  }));

  return NextResponse.json({ submissions: safe });
}