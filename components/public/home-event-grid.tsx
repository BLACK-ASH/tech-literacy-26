import Link from "next/link";
import { HomeReveal } from "@/components/public/home-reveal";
import { scheduleRows, type HomeEvent } from "@/lib/home-content";

export function HomeEventGrid({ events }: { events: HomeEvent[] }) {
  const rows = scheduleRows(events);
  return (
    <section id="all-events" data-section="events" className="landing-section" aria-labelledby="all-events-title">
      <HomeReveal className="mx-auto max-w-7xl">
        <p data-home-reveal-item className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">
          The full line-up
        </p>
        <h2 id="all-events-title" data-home-reveal-item className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">
          Six events. One day.
        </h2>
        <div className="landing-grid mt-10">
          {rows.map((row, index) => (
            <Link key={row.slug} href={`/events/${row.slug}`} data-home-reveal-item className="event-card p-6">
              <span className="font-mono text-xs text-accent-highlight">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-5 text-2xl font-bold tracking-tight">{row.name}</h3>
              <p className="mt-2 text-sm text-text-secondary">{row.meta}</p>
              <p className="mt-1 text-sm text-text-secondary">{row.duration}</p>
              <span className="mt-6 inline-block text-sm font-semibold text-accent-highlight">View Details →</span>
            </Link>
          ))}
        </div>
      </HomeReveal>
    </section>
  );
}
