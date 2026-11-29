import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { executeCode } from "@/lib/judge0";

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;
  const body = await request.json().catch(() => ({}));
  const challengeId = typeof body.challengeId === "string" ? body.challengeId : "";
  const language = typeof body.language === "string" ? body.language : "javascript";
  const code = typeof body.code === "string" ? body.code : "";
  const idempotencyKey = typeof body.idempotencyKey === "string" && body.idempotencyKey
    ? body.idempotencyKey
    : randomUUID();
  if (!challengeId || !code) return NextResponse.json({ error: "challengeId and code required" }, { status: 400 });

  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (session.status !== "live") return NextResponse.json({ error: "Session is not live" }, { status: 409 });

  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 403 });

  const existing = await prisma.submission.findUnique({ where: { idempotencyKey } });
  if (existing) {
    return NextResponse.json({
      submission: existing,
      passed: existing.passedTests,
      total: existing.totalTests,
      scoreDelta: existing.scoreDelta,
    });
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { testCases: { orderBy: { order: "asc" } } },
  });
  if (!challenge || challenge.eventId !== session.eventId) {
    return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
  }

  const scoringConfig = await prisma.scoringConfig.findUnique({ where: { eventId: session.eventId } });
  const penalty = scoringConfig?.penaltyPerFailure ?? 2;

  let passed = 0;
  const total = challenge.testCases.length || 1;
  let firstError = "";
  let totalTime = 0;
  for (const tc of challenge.testCases) {
    const exec = await executeCode({ sourceCode: code, language, stdin: tc.input });
    const actual = exec.stdout.trim();
    const ok = exec.passed && actual === tc.expectedOutput.trim();
    if (ok) passed++;
    if (!firstError && (exec.stderr || exec.compileOutput)) firstError = exec.stderr || exec.compileOutput;
    totalTime += Number(exec.time) || 0;
  }

  const fullPoints = challenge.points;
  const partialMode = scoringConfig?.partialCreditMode || "ratio";
  let earned = 0;
  if (passed === total) earned = fullPoints;
  else if (partialMode === "ratio") earned = Math.round(fullPoints * (passed / total));
  else if (passed > 0) earned = Math.round(fullPoints * (passed / total));

  const allPassed = passed === total && total > 0;
  const scoreDelta = allPassed ? earned : earned - penalty;

  const submission = await prisma.submission.create({
    data: {
      sessionId,
      participantId: participant.id,
      challengeId,
      languageId: language,
      code,
      kind: "submit",
      status: "completed",
      passedTests: passed,
      totalTests: total,
      scoreDelta,
      executionTimeMs: Math.round(totalTime * 1000),
      errorMessage: firstError || null,
      completedAt: new Date(),
      idempotencyKey,
    },
  });

  return NextResponse.json({
    submissionId: submission.id,
    passed,
    total,
    scoreDelta,
    status: firstError ? "failed" : "completed",
    error: firstError || null,
  });
}