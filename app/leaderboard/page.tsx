import Link from "next/link";
import { ARCHIVED_EVENTS, RESULTS_BY_EVENT } from "@/data";

export default function LeaderboardPage() {
  const events = ARCHIVED_EVENTS.filter(
    (event) => event.published && (RESULTS_BY_EVENT[event.id]?.length ?? 0) > 0,
  );

  return (
    <main className="landing-page min-h-screen">
      <section className="landing-section">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">Archive</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">LEADERBOARDS</h1>
          <p className="mt-4 text-text-secondary">
            Published final standings for every event recorded in the archive.
          </p>
        </div>
      </section>

      {events.map((event) => {
        const rows = RESULTS_BY_EVENT[event.id] ?? [];
        return (
          <section key={event.id} className="landing-section" aria-labelledby={`lb-${event.slug}`}>
            <div className="mx-auto max-w-4xl">
              <h2 id={`lb-${event.slug}`} className="text-2xl font-black tracking-[-0.03em] md:text-3xl">
                {event.name}
              </h2>
              <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {rows.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <span className="font-medium">
                      #{row.rank} {row.playerName}
                    </span>
                    <span className="text-text-secondary">
                      {row.totalScore} pts · {row.timeTakenMs === null ? "—" : `${row.timeTakenMs} ms`}
                    </span>
                  </div>
                ))}
              </div>
              <Link
                href={`/events/${event.slug}`}
                className="mt-4 inline-block text-sm font-semibold text-accent-highlight"
              >
                Event details →
              </Link>
            </div>
          </section>
        );
      })}
    </main>
  );
}
