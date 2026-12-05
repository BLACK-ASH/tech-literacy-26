import Link from "next/link";
import { notFound } from "next/navigation";
import { ARCHIVED_RESULTS, ARCHIVED_SESSIONS, EVENT_BY_ID } from "@/data";
import { Card } from "@/components/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return ARCHIVED_SESSIONS.map((session) => ({ id: session.id }));
}

export default async function AdminSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = ARCHIVED_SESSIONS.find((entry) => entry.id === id);
  if (!session) notFound();

  const event = EVENT_BY_ID[session.eventId];
  const results = ARCHIVED_RESULTS.filter((result) => result.sessionId === session.id).sort(
    (a, b) => a.rank - b.rank,
  );

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="app-stage__eyebrow">SESSION</p>
          <h1 className="text-3xl font-bold">{event?.name ?? "Event"}</h1>
        </div>
        <Link href="/admin/sessions" className="text-sm text-accent underline">
          Back to sessions
        </Link>
      </div>

      <Card>
        <table className="w-full text-sm">
          <tbody>
            {[
              ["Status", session.status],
              [
                "Started",
                session.startedAt ? new Date(session.startedAt).toLocaleString("en-GB") : "not recorded",
              ],
              [
                "Ended",
                session.endedAt ? new Date(session.endedAt).toLocaleString("en-GB") : "not recorded",
              ],
              ["Duration", `${Math.round(session.durationSeconds / 60)} minutes`],
              ["Participants", String(results.length)],
            ].map(([label, value]) => (
              <tr key={label} className="border-b border-white/10 last:border-0">
                <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">
                  {label}
                </th>
                <td className="px-3 py-2 font-mono">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-secondary">
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result) => (
                <tr key={result.id} className="border-b border-white/5">
                  <td className="px-4 py-3 font-mono">#{result.rank}</td>
                  <td className="px-4 py-3">{result.playerName}</td>
                  <td className="px-4 py-3 font-mono">{result.totalScore}</td>
                  <td className="px-4 py-3 text-text-secondary">
                    {result.timeTakenMs === null ? "—" : `${result.timeTakenMs} ms`}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/results/${result.id}`} className="text-accent underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
