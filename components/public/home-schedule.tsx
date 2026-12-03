import Link from "next/link";
import { HomeReveal } from "@/components/public/home-reveal";
import { EVENT_DATE, scheduleRows, type HomeEvent } from "@/lib/home-content";

export function HomeSchedule({ events }: { events: HomeEvent[] }) {
  return (
    <section id="event-schedule" data-section="schedule" className="landing-section schedule-ledger" aria-labelledby="schedule-title">
      <HomeReveal className="mx-auto max-w-5xl">
        <p data-home-reveal-item className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">
          {EVENT_DATE}
        </p>
        <h2 id="schedule-title" data-home-reveal-item className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">
          Event schedule
        </h2>
        <p data-home-reveal-item className="mt-4 text-text-secondary">
          Exact session times and venues were not recorded in the production data.
        </p>
        <ol className="landing-timeline mt-10">
          {scheduleRows(events).map((row) => (
            <li key={row.slug} data-home-reveal-item className="timeline-row">
              <Link href={`/events/${row.slug}`} className="group block">
                <span className="font-mono text-xs text-accent-highlight">{row.duration}</span>
                <h3 className="mt-2 text-xl font-bold group-hover:text-accent-highlight">{row.name}</h3>
                <p className="mt-1 text-sm text-text-secondary">{row.meta}</p>
              </Link>
            </li>
          ))}
        </ol>
      </HomeReveal>
    </section>
  );
}
