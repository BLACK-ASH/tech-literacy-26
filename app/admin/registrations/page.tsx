import Link from "next/link";
import {
  ARCHIVED_REGISTRATIONS,
  ARCHIVED_TEAMS,
  EVENT_BY_ID,
  PLAYER_BY_ID,
} from "@/data";
import { Card } from "@/components/ui";

export default function AdminRegistrationsPage() {
  const registrations = [...ARCHIVED_REGISTRATIONS].sort((a, b) =>
    b.registeredAt.localeCompare(a.registeredAt),
  );

  return (
    <main className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Registrations</h1>
        <p className="mt-1 text-sm text-text-secondary">
          {registrations.length} public registration records, including cancelled entries. Staff
          registrations are excluded.
        </p>
      </div>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-text-primary">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-secondary">
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Team</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Registered</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((registration) => {
                const event = EVENT_BY_ID[registration.eventId];
                const team = ARCHIVED_TEAMS.find(
                  (entry) =>
                    entry.eventId === registration.eventId &&
                    entry.memberPlayerIds.includes(registration.playerId),
                );
                return (
                  <tr key={registration.id} className="border-b border-white/5">
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/${registration.playerId}`}
                        className="hover:text-accent-highlight"
                      >
                        {PLAYER_BY_ID[registration.playerId]?.playerName ?? "Archived player"}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      {event ? (
                        <Link href={`/events/${event.slug}`} className="hover:text-accent-highlight">
                          {event.name}
                        </Link>
                      ) : (
                        "Archived event"
                      )}
                    </td>
                    <td className="px-4 py-3">{team?.name ?? "—"}</td>
                    <td className="px-4 py-3">{registration.status}</td>
                    <td className="px-4 py-3">
                      {new Date(registration.registeredAt).toLocaleString("en-GB")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
