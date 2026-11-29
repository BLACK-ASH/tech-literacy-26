import Link from "next/link";
import { prisma } from "@/lib/db";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ eventId?: string }>;
}) {
  const { eventId } = await searchParams;
  const events = await prisma.event.findMany({
    where: { scoringConfig: { leaderboardVisible: true } },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const selected = events.find((event) => event.id === eventId) || events[0];
  let rows: { rank: number | null; playerName: string; totalScore: number; timeTakenMs: number }[] = [];

  if (selected) {
    const session = await prisma.session.findFirst({
      where: { eventId: selected.id, status: "ended" },
      orderBy: { endedAt: "desc" },
      select: { id: true },
    });
    if (session) {
      const results = await prisma.result.findMany({
        where: { sessionId: session.id, status: "published" },
        include: { participant: { include: { player: true } } },
        orderBy: [{ rank: "asc" }, { totalScore: "desc" }],
      });
      rows = results.map((r) => ({
        rank: r.rank,
        playerName: r.participant.player.playerName,
        totalScore: r.totalScore,
        timeTakenMs: r.timeTakenMs,
      }));
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold">Leaderboards</h1>
      {events.length === 0 ? (
        <Card><p className="text-text-secondary">No leaderboards are currently visible.</p></Card>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {events.map((event) => (
              <Link
                key={event.id}
                href={`/leaderboard?eventId=${event.id}`}
                className={`rounded-md border px-3 py-2 text-sm ${
                  selected?.id === event.id ? "border-accent text-text-primary" : "border-white/10 text-text-secondary"
                }`}
              >
                {event.name}
              </Link>
            ))}
          </div>
          {rows.length === 0 ? (
            <Card><p className="text-text-secondary">No results for this event yet.</p></Card>
          ) : (
            <Card>
              <div className="space-y-2">
                {rows.map((row, index) => (
                  <div key={`${row.playerName}-${index}`} className="flex items-center justify-between border-b border-white/10 py-2 text-sm last:border-0">
                    <span className="font-medium">#{row.rank ?? "-"} {row.playerName}</span>
                    <span className="text-text-secondary">{row.totalScore} pts · {row.timeTakenMs} ms</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </main>
  );
}
