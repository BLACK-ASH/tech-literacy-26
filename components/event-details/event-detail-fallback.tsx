import Link from "next/link";
import { Card } from "@/components/ui";
import { formatDuration } from "@/lib/home-content";
import { eventDetailsContent } from "@/lib/event-details-content";
import { ArchiveNotice } from "./archive-notice";
import { EventDetailSections } from "./event-detail-sections";
import { EventRoster } from "./event-roster";
import type { EventDetailData } from "@/lib/event-page-data";

export function EventDetailFallback({ data }: { data: EventDetailData }) {
  const { event, announcements, registeredPlayers } = data;

  return (
    <main className="mx-auto max-w-4xl px-6 py-12" data-detail={event.slug}>
      <Link href="/events" className="detail-back-link">← Back to events</Link>
      <h1 className="text-3xl font-bold">{event.name}</h1>
      <p className="mt-2 text-text-secondary">{event.category}</p>
      <div className="detail-content">
        <p className="detail-fallback-meta text-sm text-text-secondary">
          {formatDuration(event.durationMinutes)} · {event.mode} · {event.participationType}
        </p>
        <EventDetailSections sections={eventDetailsContent[event.slug] ?? []} />
        <ArchiveNotice />
        <Card>
          <h2 className="font-semibold">Announcements</h2>
          {announcements.length === 0 ? (
            <p className="mt-2 text-sm text-text-secondary">No announcements yet.</p>
          ) : (
            <ul className="mt-2 grid gap-3">
              {announcements.map((item) => (
                <li key={item.id} className="text-sm">
                  <strong>{item.title}</strong>
                  <p className="text-text-secondary">{item.body}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <EventRoster
          players={registeredPlayers}
          heading={event.participationType.toLowerCase().includes("team") ? "Registered teams" : undefined}
        />
      </div>
    </main>
  );
}
