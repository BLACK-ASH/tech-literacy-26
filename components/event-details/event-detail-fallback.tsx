import Link from "next/link";
import { Card } from "@/components/ui";
import { EventRegistration } from "@/components/event-registration";
import { TeamEventPanel } from "@/components/team-event-panel";
import { formatDuration } from "@/lib/home-content";
import { eventDetailsContent } from "@/lib/event-details-content";
import { EventDetailSections } from "./event-detail-sections";
import { EventRoster } from "./event-roster";
import type { EventDetailData } from "@/lib/event-page-data";

export function EventDetailFallback({ data }: { data: EventDetailData }) {
  const { event, authenticated, registered, announcements, registeredPlayers, teamSummary, teamManagement, playerId } = data;
  const teamEvent = event.participationType.toLowerCase().includes("team");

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
        {teamEvent ? (
          <TeamEventPanel
            eventId={event.id}
            authenticated={authenticated}
            registered={registered}
            registrationOpen={event.registrationOpen}
            playerId={playerId}
            teamSummary={teamSummary}
            teamManagement={teamManagement}
          />
        ) : (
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
        )}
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
