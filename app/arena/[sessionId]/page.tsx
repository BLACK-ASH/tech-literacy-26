import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { computeRemaining } from "@/lib/sessions";
import { canParticipantAct } from "@/lib/participants";
import { teamParticipationErrorForPlayer } from "@/lib/teams";
import { ArenaClient } from "@/components/arena-client";
import { ArenaTimer } from "@/components/arena-timer";
import { SessionGuard } from "@/components/session-guard";
import { ArenaLobby } from "@/components/arena-lobby";
import { Card, Button } from "@/components/ui";
import { getEventDesign, eventAccentStyle } from "@/lib/event-design";
import { arenaPathForEvent } from "@/lib/arena-routing";
import { CHALLENGES_PER_ROUND, selectSessionRoundsFlat, ROUND_ORDER_SIZE } from "@/lib/arena-rounds";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ArenaPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const current = await getCurrentPlayer();
  if (!current) redirect("/login");

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { event: { select: { name: true, slug: true, participationType: true } } },
  });
  if (!session) redirect("/join");

  const canonicalPath = arenaPathForEvent(session.event.slug, sessionId);
  if (canonicalPath !== `/arena/${sessionId}`) {
    redirect(canonicalPath ?? "/join");
  }

  const design = getEventDesign(session.event.slug);
  const stageStyle = design ? eventAccentStyle(design) : undefined;

  const participant = await prisma.sessionParticipant.findUnique({
    where: { sessionId_playerId: { sessionId, playerId: current.profile.id } },
  });
  if (!participant) {
    return (
      <div className="app-stage app-stage--arena" style={stageStyle}>
        <Card className="app-stage__panel mx-auto max-w-2xl">
          <p className="app-stage__eyebrow">DIGITAL ARENA / ACCESS</p>
          <h1 className="app-stage__title">Session</h1>
          <p className="mt-4 text-text-secondary">You are not checked in to this session.</p>
          <div className="app-stage__actions mt-3">
            <Link href="/join"><Button>Join with pass code</Button></Link>
          </div>
        </Card>
      </div>
    );
  }

  if (!canParticipantAct(participant.status)) {
    return (
      <div className="app-stage app-stage--arena" style={stageStyle}>
        <Card className="app-stage__panel mx-auto max-w-2xl">
          <p className="app-stage__eyebrow">DIGITAL ARENA / ENDED</p>
          <h1 className="app-stage__title">{session.event.name}</h1>
          <p className="mt-4 text-text-secondary">Your participation in this session has ended.</p>
          {participant.terminatedReason && (
            <p className="mt-1 text-sm text-text-secondary">Reason: {participant.terminatedReason}</p>
          )}
        </Card>
      </div>
    );
  }

  if (session.status !== "live") {
    return (
      <div className="app-stage app-stage--arena" style={stageStyle}>
        <ArenaLobby
          key={sessionId}
          sessionId={sessionId}
          eventName={session.event.name}
          initialStatus={session.status}
          initialRemainingSeconds={computeRemaining(session)}
        />
      </div>
    );
  }

  const teamError = await teamParticipationErrorForPlayer(
    session.eventId,
    session.event.participationType,
    current.profile.id,
  );
  if (teamError) {
    return (
      <div className="app-stage app-stage--arena" style={stageStyle}>
        <Card className="app-stage__panel mx-auto max-w-2xl">
          <p className="app-stage__eyebrow">DIGITAL ARENA / ELIGIBILITY</p>
          <h1 className="app-stage__title">{session.event.name}</h1>
          <p className="mt-4 text-text-secondary">{teamError}</p>
        </Card>
      </div>
    );
  }

  await prisma.sessionParticipant.update({
    where: { id: participant.id },
    data: { status: "active", lastSeenAt: new Date() },
  });

  const [challenges, submissions] = await Promise.all([
    prisma.challenge.findMany({
      where: { eventId: session.eventId },
      include: { testCases: { orderBy: { order: "asc" } } },
      orderBy: { order: "asc" },
    }),
    prisma.submission.findMany({
      where: { sessionId, participantId: participant.id, kind: "submit", status: "completed" },
      select: { challengeId: true },
    }),
  ]);

  const safe = challenges.map((challenge) => ({
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    difficulty: challenge.difficulty,
    points: challenge.points,
    order: challenge.order,
    languageConfig: challenge.languageConfig,
    content: challenge.content,
    sampleTests: challenge.testCases
      .filter((tc) => tc.kind !== "hidden")
      .map((tc) => ({ id: tc.id, input: tc.input, expectedOutput: tc.expectedOutput })),
  }));
  const rawRounds = selectSessionRoundsFlat(safe, sessionId, CHALLENGES_PER_ROUND);
  const rounds = rawRounds.map((round, roundIndex) =>
    round.map((challenge, position) => ({ ...challenge, order: roundIndex * ROUND_ORDER_SIZE + position })),
  );

  return (
    <div className="app-stage app-stage--arena" style={stageStyle}>
      <SessionGuard sessionId={sessionId}>
        <ArenaTimer sessionId={sessionId} initialRemainingSeconds={computeRemaining(session)} />
        <ArenaClient
          sessionId={sessionId}
          rounds={rounds}
          completedChallengeIds={submissions.map((submission) => submission.challengeId)}
        />
      </SessionGuard>
    </div>
  );
}