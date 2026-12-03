import Link from "next/link";
import { ARCHIVED_RESULTS } from "@/data";
import { Card } from "@/components/ui";

export default function AdminResultsPage() {
  const results = [...ARCHIVED_RESULTS].sort((a, b) =>
    a.eventName.localeCompare(b.eventName) || a.rank - b.rank,
  );

  return (
    <main className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Results</h1>
        <p className="mt-1 text-sm text-text-secondary">
          {results.length} published results. Pending, reviewed and unpublished results are excluded.
        </p>
      </div>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-text-primary">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-secondary">
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result) => (
                <tr key={result.id} className="border-b border-white/5">
                  <td className="px-4 py-3">{result.eventName}</td>
                  <td className="px-4 py-3 font-mono">#{result.rank}</td>
                  <td className="px-4 py-3">{result.playerName}</td>
                  <td className="px-4 py-3 font-mono">{result.totalScore}</td>
                  <td className="px-4 py-3 text-text-secondary">
                    {result.timeTakenMs === null ? "—" : `${result.timeTakenMs} ms`}
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {new Date(result.publishedAt).toLocaleDateString("en-GB")}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/results/${result.id}`} className="text-accent underline">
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
