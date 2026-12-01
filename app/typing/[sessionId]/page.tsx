import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { computeRemaining } from "@/lib/sessions";
import { getEventDesign, eventAccentStyle } from "@/lib/event-design";
import { arenaPathForEvent } from "@/lib/arena-routing";
import { TypingClient } from "@/components/typing-client";
import { ArenaTimer } from "@/components/arena-timer";
import { SessionGuard } from "@/components/session-guard";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function TypingPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const current = await getCurrentPlayer();
  if (!current) redirect("/login");
  const session = await prisma.session.findUnique({ where: { id: sessionId }, include: { event: { select: { name: true, slug: true } } } });
  if (!session) redirect("/join");
  const canonicalPath = arenaPathForEvent(session.event.slug, sessionId);
  if (canonicalPath !== `/typing/${sessionId}`) {
    redirect(canonicalPath ?? "/join");
  }
  const design = getEventDesign(session.event.slug);
  const stageStyle = design ? eventAccentStyle(design) : undefined;
  const participant = await prisma.sessionParticipant.findUnique({ where: { sessionId_playerId: { sessionId, playerId: current.profile.id } } });
  if (!participant) {
    return (
      <div className="app-stage app-stage--arena" style={stageStyle}>
        <Card className="app-stage__panel mx-auto max-w-2xl">
          <p className="app-stage__eyebrow">KEYBOARD NINJAS / ACCESS</p>
          <h1 className="app-stage__title">Session</h1>
          <p className="mt-4 text-text-secondary">Not checked in.</p>
        </Card>
      </div>
    );
  }
  if (session.status !== "live") {
    return (
      <div className="app-stage app-stage--arena" style={stageStyle}>
        <Card className="app-stage__panel mx-auto max-w-2xl">
          <p className="app-stage__eyebrow">KEYBOARD NINJAS / STANDBY</p>
          <h1 className="app-stage__title">{session.event.name}</h1>
          <p className="mt-4 text-text-secondary">Status: {session.status} · Remaining {computeRemaining(session)}s</p>
        </Card>
      </div>
    );
  }
  await prisma.sessionParticipant.update({ where: { id: participant.id }, data: { status: "active", lastSeenAt: new Date() } });
  return (
    <div className="app-stage app-stage--arena" style={stageStyle}>
      <SessionGuard sessionId={sessionId}>
        <ArenaTimer sessionId={sessionId} initialRemainingSeconds={computeRemaining(session)} />
        <TypingClient sessionId={sessionId} />
      </SessionGuard>
    </div>
  );
}
