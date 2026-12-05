import Link from "next/link";
import { ARCHIVED_EVENTS, ARCHIVED_RESULTS, ARCHIVED_SESSIONS, EVENT_BY_ID } from "@/data";
import { Card } from "@/components/ui";

export default function AdminSessionsPage() {
  const sessions = [...ARCHIVED_SESSIONS].sort((a, b) =>
    (b.endedAt ?? b.createdAt).localeCompare(a.endedAt ?? a.createdAt),
  );

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Digital Sessions</h1>
        <p className="mt-1 text-sm text-text-secondary">
          {sessions.length} recorded arena sessions across {ARCHIVED_EVENTS.length} events.
        </p>
      </div>

      <div className="grid gap-4">
        {sessions.map((session) => {
          const event = EVENT_BY_ID[session.eventId];
          const results = ARCHIVED_RESULTS.filter((result) => result.sessionId === session.id);
          return (
            <Card key={session.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold">{event?.name ?? "Event"}</h2>
                  <p className="text-sm text-text-secondary">
                    Status: {session.status} · Participants: {results.length}
                  </p>
                  <p className="text-sm text-text-secondary">
                    Started:{" "}
                    {session.startedAt
                      ? new Date(session.startedAt).toLocaleString("en-GB")
                      : "not recorded"}
                  </p>
                  <p className="text-sm text-text-secondary">
                    Ended:{" "}
                    {session.endedAt
                      ? new Date(session.endedAt).toLocaleString("en-GB")
                      : "not recorded"}
                  </p>
                </div>
                <Link
                  href={`/admin/sessions/${session.id}`}
                  className="text-sm font-semibold text-accent-highlight"
                >
                  View session →
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
