import Link from "next/link";
import { notFound } from "next/navigation";
import { ARCHIVED_RESULTS, ARCHIVED_SESSIONS } from "@/data";
import { Card } from "@/components/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return ARCHIVED_RESULTS.map((result) => ({ id: result.id }));
}

export default async function AdminResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = ARCHIVED_RESULTS.find((entry) => entry.id === id);
  if (!result) notFound();

  const session = ARCHIVED_SESSIONS.find((entry) => entry.id === result.sessionId);
  const sessionResults = ARCHIVED_RESULTS.filter(
    (entry) => entry.sessionId === result.sessionId,
  ).sort((a, b) => a.rank - b.rank);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="app-stage__eyebrow">RESULT</p>
          <h1 className="text-3xl font-bold">{result.playerName}</h1>
        </div>
        <Link href="/admin/results" className="text-sm text-accent underline">
          Back to results
        </Link>
      </div>

      <Card>
        <table className="w-full text-sm">
          <tbody>
            {[
              ["Event", result.eventName],
              ["Session", session ? new Date(session.createdAt).toLocaleDateString("en-GB") : "—"],
              ["Score", `${result.totalScore} pts`],
              ["Rank", `#${result.rank}`],
              ["Time taken", result.timeTakenMs === null ? "—" : `${result.timeTakenMs} ms`],
              ["Status", result.status],
              ["Published", new Date(result.publishedAt).toLocaleDateString("en-GB")],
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
              </tr>
            </thead>
            <tbody>
              {sessionResults.map((entry) => (
                <tr key={entry.id} className="border-b border-white/5">
                  <td className="px-4 py-3 font-mono">#{entry.rank}</td>
                  <td className="px-4 py-3">{entry.playerName}</td>
                  <td className="px-4 py-3 font-mono">{entry.totalScore}</td>
                  <td className="px-4 py-3 text-text-secondary">
                    {entry.timeTakenMs === null ? "—" : `${entry.timeTakenMs} ms`}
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
