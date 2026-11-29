import Link from "next/link";
import { Card } from "@/components/ui";
import { EventRegistration } from "@/components/event-registration";
import { formatDuration } from "@/lib/home-content";
import type { EventDetailData } from "@/lib/event-page-data";

export function EventDetailFallback({ data }: { data: EventDetailData }) {
  const { event, authenticated, registered, announcements } = data;

  return (
    <main className="mx-auto max-w-4xl px-6 py-12" data-detail={event.slug}>
      <h1 className="text-3xl font-bold">{event.name}</h1>
      <p className="mt-2 text-text-secondary">{event.category}</p>
      <div className="mt-6 grid gap-4">
        <Card>
          <p className="text-sm">{event.description}</p>
          <p className="mt-2 text-sm text-text-secondary">
            {formatDuration(event.durationMinutes)} · {event.mode} · {event.participationType}
          </p>
          {event.prepDescription && <p className="mt-2 text-sm text-text-secondary">{event.prepDescription}</p>}
          {event.venue && <p className="mt-2 text-sm text-text-secondary">Venue: {event.venue}</p>}
          {event.scheduleStart && (
            <p className="mt-2 text-sm text-text-secondary">
              Schedule: {new Date(event.scheduleStart).toLocaleString()} –{" "}
              {event.scheduleEnd ? new Date(event.scheduleEnd).toLocaleString() : "TBA"}
            </p>
          )}
          {event.rules && <p className="mt-4 whitespace-pre-wrap text-sm text-text-secondary">{event.rules}</p>}
          {event.instructions && <p className="mt-4 whitespace-pre-wrap text-sm text-text-secondary">{event.instructions}</p>}
        </Card>
        {event.participationType.toLowerCase().includes("team") && (
          <Card>
            <Link href="/dashboard/teams" className="text-sm font-semibold text-accent-highlight">
              Manage team
            </Link>
          </Card>
        )}
        <Card>
          <p className="text-sm">{event.registrationOpen ? "Registration is open." : "Registration Closed"}</p>
          <div className="mt-3">
            {authenticated ? (
              <EventRegistration eventId={event.id} registered={registered} />
            ) : (
              <Link href="/login" className="text-sm font-semibold text-accent-highlight">
                Login to register
              </Link>
            )}
          </div>
        </Card>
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
      </div>
    </main>
  );
}
