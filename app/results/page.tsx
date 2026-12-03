import Link from "next/link";
import { ARCHIVED_EVENTS, RESULTS_BY_EVENT } from "@/data";
import { Card } from "@/components/ui";

export default function ResultsPage() {
  const events = ARCHIVED_EVENTS.filter(
    (event) => event.published && (RESULTS_BY_EVENT[event.id]?.length ?? 0) > 0,
  );

  return (
    <main className="landing-page min-h-screen">
      <section className="landing-section">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">
            Published archive
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">RESULTS</h1>
          <p className="mt-4 text-text-secondary">
            Final published standings recorded after each event. Top ranks are highlighted.
          </p>
        </div>
      </section>

      {events.map((event) => {
        const rows = RESULTS_BY_EVENT[event.id] ?? [];
        return (
          <section key={event.id} className="landing-section" aria-labelledby={`event-${event.slug}`}>
            <div className="mx-auto max-w-6xl">
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">Event</p>
              <h2 id={`event-${event.slug}`} className="mt-2 text-3xl font-black tracking-[-0.04em] md:text-5xl">
                {event.name}
              </h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {rows.map((result) => {
                  const top = result.rank <= 3;
                  return (
                    <Link key={result.id} href={`/results/${result.id}`} className="block">
                      <Card
                        className={`relative h-full overflow-hidden ${top ? "border-accent-highlight/60" : ""}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-text-secondary">
                              {top ? "Top performer" : "Participant"}
                            </p>
                            <p className="mt-1 text-lg font-bold text-text-primary">{result.playerName}</p>
                          </div>
                          <div
                            className={`flex h-14 w-14 items-center justify-center rounded-full border text-xl font-black ${
                              top
                                ? "border-accent-highlight bg-accent-highlight/20 text-accent-highlight"
                                : "border-white/20 bg-white/5 text-text-primary"
                            }`}
                          >
                            {result.rank}
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between text-sm">
                          <span className="text-text-secondary">Score</span>
                          <span className="font-mono font-bold text-text-primary">{result.totalScore} pts</span>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}
    </main>
  );
}
