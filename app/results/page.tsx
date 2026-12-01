import { prisma } from "@/lib/db";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

async function loadResults() {
  return prisma.result.findMany({
    where: { status: "published" },
    include: { participant: { include: { player: true } }, session: { include: { event: true } } },
    orderBy: [{ session: { event: { name: "asc" } } }, { rank: "asc" }],
  });
}

export default async function ResultsPage() {
  const results = (await loadResults().catch(() => [])) as Awaited<ReturnType<typeof loadResults>>;

  const byEvent = new Map<string, typeof results>();
  for (const r of results) {
    const key = r.session.event.name;
    if (!byEvent.has(key)) byEvent.set(key, []);
    byEvent.get(key)!.push(r);
  }

  return (
    <main className="landing-page min-h-screen">
      <section className="landing-section">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">Published</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">RESULTS</h1>
          <p className="mt-4 text-text-secondary">Final standings by event. Top ranks highlighted.</p>
        </div>
      </section>

      {results.length === 0 ? (
        <section className="landing-section">
          <div className="mx-auto max-w-6xl">
            <Card>
              <p className="text-text-secondary">No published results yet.</p>
            </Card>
          </div>
        </section>
      ) : (
        Array.from(byEvent.entries()).map(([eventName, rows]) => (
          <section key={eventName} className="landing-section" aria-labelledby={`event-${eventName}`}>
            <div className="mx-auto max-w-6xl">
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">Event</p>
              <h2 id={`event-${eventName}`} className="mt-2 text-3xl font-black tracking-[-0.04em] md:text-5xl">
                {eventName}
              </h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {rows
                  .slice()
                  .sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999))
                  .map((r) => {
                    const rank = r.rank ?? "-";
                    const top = typeof r.rank === "number" && r.rank <= 3;
                    return (
                      <Card
                        key={r.id}
                        className={`relative overflow-hidden ${top ? "border-accent-highlight/60" : ""}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-text-secondary">
                              {top ? "Top performer" : "Participant"}
                            </p>
                            <p className="mt-1 text-lg font-bold text-text-primary">
                              {r.participant.player.playerName}
                            </p>
                          </div>
                          <div
                            className={`flex h-14 w-14 items-center justify-center rounded-full border text-xl font-black ${
                              top
                                ? "border-accent-highlight bg-accent-highlight/20 text-accent-highlight"
                                : "border-white/20 bg-white/5 text-text-primary"
                            }`}
                          >
                            {rank}
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between text-sm">
                          <span className="text-text-secondary">Score</span>
                          <span className="font-mono font-bold text-text-primary">{r.totalScore} pts</span>
                        </div>
                      </Card>
                    );
                  })}
              </div>
            </div>
          </section>
        ))
      )}
    </main>
  );
}
