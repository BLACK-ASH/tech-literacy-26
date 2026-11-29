import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { computeRemaining } from "@/lib/sessions";
import { canParticipantAct } from "@/lib/participants";
import { ArenaClient } from "@/components/arena-client";
import { SessionGuard } from "@/components/session-guard";
import { Card, Button } from "@/components/ui";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ArenaPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const current = await getCurrentPlayer();
  if (!current) redirect("/login");

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { event: { select: { name: true } } },
  });
  if (!session) redirect("/join");

  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <Card>
          <p className="text-text-secondary">You are not checked in to this session.</p>
          <div className="mt-3">
            <Link href="/join"><Button>Join with pass code</Button></Link>
          </div>
        </Card>
      </main>
    );
  }

  if (!canParticipantAct(participant.status)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <Card>
          <h1 className="text-2xl font-bold">{session.event.name}</h1>
          <p className="mt-2 text-text-secondary">Your participation in this session has ended.</p>
          {participant.terminatedReason && (
            <p className="mt-1 text-sm text-text-secondary">Reason: {participant.terminatedReason}</p>
          )}
        </Card>
      </main>
    );
  }

  if (session.status !== "live") {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <Card>
          <h1 className="text-2xl font-bold">{session.event.name}</h1>
          <p className="mt-2 text-text-secondary">Session status: {session.status}</p>
          <p className="mt-1 text-text-secondary">Remaining: {computeRemaining(session)}s</p>
          <p className="mt-3 text-sm text-text-secondary">Waiting for admin to start the session.</p>
        </Card>
      </main>
    );
  }

  await prisma.sessionParticipant.update({
    where: { id: participant.id },
    data: { status: "active", lastSeenAt: new Date() },
  });

  const challenges = await prisma.challenge.findMany({
    where: { eventId: session.eventId },
    include: { testCases: { orderBy: { order: "asc" } } },
    orderBy: { order: "asc" },
  });

  const safe = challenges.map((challenge) => ({
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    difficulty: challenge.difficulty,
    points: challenge.points,
    languageConfig: challenge.languageConfig,
    content: challenge.content,
    sampleTests: challenge.testCases
      .filter((tc) => tc.kind !== "hidden")
      .map((tc) => ({ id: tc.id, input: tc.input, expectedOutput: tc.expectedOutput })),
  }));

  return <SessionGuard sessionId={sessionId}><ArenaClient sessionId={sessionId} challenges={safe} /></SessionGuard>;
}