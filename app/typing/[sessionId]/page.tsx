import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { computeRemaining } from "@/lib/sessions";
import { TypingClient } from "@/components/typing-client";
import { SessionGuard } from "@/components/session-guard";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function TypingPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const current = await getCurrentPlayer();
  if (!current) redirect("/login");
  const session = await prisma.session.findUnique({ where: { id: sessionId }, include: { event: { select: { name: true } } } });
  if (!session) redirect("/join");
  const participant = await prisma.sessionParticipant.findUnique({ where: { sessionId_playerId: { sessionId, playerId: current.profile.id } } });
  if (!participant) {
    return <main className="mx-auto max-w-2xl px-6 py-12"><Card><p className="text-text-secondary">Not checked in.</p></Card></main>;
  }
  if (session.status !== "live") {
    return <main className="mx-auto max-w-2xl px-6 py-12"><Card><h1 className="text-2xl font-bold">{session.event.name}</h1><p className="mt-2 text-text-secondary">Status: {session.status} · Remaining {computeRemaining(session)}s</p></Card></main>;
  }
  await prisma.sessionParticipant.update({ where: { id: participant.id }, data: { status: "active", lastSeenAt: new Date() } });
  return <SessionGuard sessionId={sessionId}><TypingClient sessionId={sessionId} /></SessionGuard>;
}