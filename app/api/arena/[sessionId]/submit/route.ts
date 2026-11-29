import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { executeCode } from "@/lib/judge0";
import { codeSubmissionSchema, validationError } from "@/lib/validation";
import { canParticipantAct } from "@/lib/participants";
import { rateLimitOrResponse } from "@/lib/rate-limit-response";
import { withSubmissionLock } from "@/lib/submission-lock";

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;
  const parsed = codeSubmissionSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json(validationError(parsed.error), { status: 400 });
  const { challengeId, language, code } = parsed.data;
  const clientIdempotencyKey = parsed.data.idempotencyKey || randomUUID();

  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (session.status !== "live") return NextResponse.json({ error: "Session is not live" }, { status: 409 });

  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  if (!canParticipantAct(participant.status)) return NextResponse.json({ error: "Participation ended" }, { status: 409 });
  const limited = rateLimitOrResponse(current.profile.id, "submit");
  if (limited) return limited;
  const idempotencyKey = `${sessionId}:${participant.id}:${clientIdempotencyKey}`;

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { testCases: { orderBy: { order: "asc" } } },
  });
  if (!challenge || challenge.eventId !== session.eventId) {
    return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
  }
  if (challenge.testCases.length > 50) {
    return NextResponse.json({ error: "Too many test cases" }, { status: 400 });
  }

  const scoringConfig = await prisma.scoringConfig.findUnique({ where: { eventId: session.eventId } });
  const penalty = scoringConfig?.penaltyPerFailure ?? 2;

  const outcome = await withSubmissionLock(`${sessionId}:${participant.id}:${challengeId}`, async () => {
    const existing = await prisma.submission.findUnique({ where: { idempotencyKey } });
    if (existing) {
      return {
        existing: true as const,
        passed: existing.passedTests,
        total: existing.totalTests,
        scoreDelta: existing.scoreDelta,
        error: existing.errorMessage,
      };
    }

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
    return { existing: false as const, submissionId: submission.id, passed, total, scoreDelta, error: firstError };
  });

  if (outcome.existing) {
    return NextResponse.json({
      passed: outcome.passed,
      total: outcome.total,
      scoreDelta: outcome.scoreDelta,
      error: outcome.error,
    });
  }
  return NextResponse.json({
    submissionId: outcome.submissionId,
    passed: outcome.passed,
    total: outcome.total,
    scoreDelta: outcome.scoreDelta,
    status: outcome.error ? "failed" : "completed",
    error: outcome.error || null,
  });
}
