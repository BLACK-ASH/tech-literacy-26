import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { executeCode } from "@/lib/judge0";
import { codeSubmissionSchema, validationError } from "@/lib/validation";
import { canParticipantAct } from "@/lib/participants";
import { rateLimitOrResponse } from "@/lib/rate-limit-response";

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { sessionId } = await params;
  const parsed = codeSubmissionSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json(validationError(parsed.error), { status: 400 });
  const { challengeId, language, code } = parsed.data;

  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (session.status !== "live") return NextResponse.json({ error: "Session is not live" }, { status: 409 });

  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  if (!canParticipantAct(participant.status)) return NextResponse.json({ error: "Participation ended" }, { status: 409 });
  const limited = rateLimitOrResponse(current.profile.id, "run");
  if (limited) return limited;

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { testCases: { where: { kind: { not: "hidden" } }, orderBy: { order: "asc" } } },
  });
  if (!challenge || challenge.eventId !== session.eventId) {
    return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
  }

  const results = [];
  for (const tc of challenge.testCases) {
    const exec = await executeCode({ sourceCode: code, language, stdin: tc.input });
    const actual = exec.stdout.trim();
    const passed = exec.passed && actual === tc.expectedOutput.trim();
    results.push({
      testCaseId: tc.id,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      actualOutput: exec.stdout,
      passed,
      status: exec.status,
      error: exec.stderr || exec.compileOutput,
    });
  }

  return NextResponse.json({ results });
}