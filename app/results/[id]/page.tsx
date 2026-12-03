import Link from "next/link";
import { notFound } from "next/navigation";
import { ARCHIVED_RESULTS } from "@/data";
import { Card } from "@/components/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return ARCHIVED_RESULTS.map((result) => ({ id: result.id }));
}

export default async function ResultDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = ARCHIVED_RESULTS.find((entry) => entry.id === id);
  if (!result) notFound();

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="app-stage__eyebrow">ARCHIVE / PUBLISHED RESULT</p>
          <h1 className="text-3xl font-bold">{result.playerName}</h1>
        </div>
        <Link className="text-sm text-accent underline" href="/results">
          Back to results
        </Link>
      </div>

      <Card>
        <table className="w-full text-sm">
          <tbody>
            {[
              ["Event", result.eventName],
              ["Score", `${result.totalScore} pts`],
              ["Rank", `#${result.rank}`],
              ["Time taken", result.timeTakenMs === null ? "—" : `${result.timeTakenMs} ms`],
              ["Status", "published"],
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

      <Card>
        <p className="text-sm text-text-secondary">
          This page preserves the published result summary. Submissions, answers and reviewer notes are
          not part of the public archive.
        </p>
        <Link href={`/events/${result.eventSlug}`} className="mt-4 inline-block text-sm font-semibold text-accent-highlight">
          View event page →
        </Link>
      </Card>
    </main>
  );
}
