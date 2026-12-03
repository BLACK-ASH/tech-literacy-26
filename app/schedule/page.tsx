import Link from "next/link";
import { ARCHIVED_EVENTS } from "@/data";
import { formatEventDuration } from "@/lib/home-content";
import { Card } from "@/components/ui";

export default function SchedulePage() {
  return (
    <main className="landing-page min-h-screen">
      <section className="landing-section">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">Archive</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">SCHEDULE</h1>
          <p className="mt-4 text-text-secondary">
            The seven-event lineup and published durations. Exact session times and venues were not
            recorded in the production data and are not invented here.
          </p>
        </div>
      </section>

      <section className="landing-section">
        <div className="mx-auto grid max-w-5xl gap-4">
          {ARCHIVED_EVENTS.filter((event) => event.published).map((event) => (
            <Card key={event.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-text-secondary">
                    {event.category}
                  </p>
                  <h2 className="mt-1 text-xl font-bold">
                    <Link href={`/events/${event.slug}`} className="hover:text-accent-highlight">
                      {event.name}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    {event.participationType} · {event.mode}
                  </p>
                </div>
                <span className="font-mono text-sm text-accent-highlight">
                  {formatEventDuration(event)}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
