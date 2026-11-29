import { prisma } from "@/lib/db";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  const results = await prisma.result
    .findMany({
      where: { status: "published" },
      include: { participant: { include: { player: true } }, session: { include: { event: true } } },
      orderBy: { rank: "asc" },
    })
    .catch(() => []);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-6 text-3xl font-bold">Results</h1>
      {results.length === 0 ? (
        <Card>
          <p className="text-text-secondary">No published results yet.</p>
        </Card>
      ) : (
        <div className="grid gap-3">
          {results.map((r) => (
            <Card key={r.id}>
              <div className="flex items-center justify-between">
                <span className="font-semibold">
                  {r.participant.player.playerName}
                </span>
                <span className="text-text-secondary">
                  {r.session.event.name} · Rank {r.rank ?? "-"} · {r.totalScore} pts
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}