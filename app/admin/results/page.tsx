import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import {
  getAdminSessionMonitor,
  provisionalResultRows,
  provisionalScoreDisplay,
  resultStateLabel,
} from "@/lib/admin-session-monitor";
import { Card, Button, Input } from "@/components/ui";
import { publishSessionResultsAction, recomputeResultsAction, updateResultAction } from "../actions";

export const dynamic = "force-dynamic";

const liveSessionLimit = 20;

export default async function AdminResultsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const [results, liveSessionRows] = await Promise.all([
    prisma.result.findMany({
      include: {
        participant: { include: { player: true } },
        session: { include: { event: true } },
      },
      orderBy: [{ totalScore: "desc" }, { rank: "asc" }],
    }),
    prisma.session.findMany({
      where: { status: { in: ["live", "paused"] } },
      select: { id: true },
      orderBy: { startedAt: "desc" },
      take: liveSessionLimit + 1,
    }),
  ]);
  const showingFirst = liveSessionRows.length > liveSessionLimit;
  const liveSessions = liveSessionRows.slice(0, liveSessionLimit);

  const provisionalGroups = (await Promise.all(
    liveSessions.map((session) => getAdminSessionMonitor(session.id)),
  )).map((payload) => ({
    sessionId: payload.session.id,
    eventName: payload.session.eventName,
    eventSlug: payload.session.eventSlug,
    status: payload.session.status,
    rows: provisionalResultRows(payload),
  }));

  const groups = new Map<string, { eventName: string; rows: typeof results }>();
  for (const result of results) {
    const group = groups.get(result.sessionId) || { eventName: result.session.event.name, rows: [] };
    group.rows.push(result);
    groups.set(result.sessionId, group);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Results Review</h1>

      <Card>
        <h2 className="text-xl font-semibold">Provisional results</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Live and paused sessions only. Scores and progress come from current attempts and submissions;
          nothing here is published.
        </p>
        {showingFirst && (
          <p className="mt-1 text-sm text-text-secondary">
            Showing first {liveSessionLimit} live sessions (newest first).
          </p>
        )}
        {provisionalGroups.length === 0 && (
          <p className="mt-3 text-sm text-text-secondary">No live or paused sessions.</p>
        )}
      </Card>
      {provisionalGroups.map((group) => (
        <Card key={`provisional-${group.sessionId}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">{group.eventName}</h2>
            <span className="text-sm text-text-secondary">{group.status} · {group.rows.length} participants</span>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-text-secondary">
                  <th className="px-3 py-2 font-medium">Player</th>
                  <th className="px-3 py-2 font-medium">Roll</th>
                  <th className="px-3 py-2 font-medium">Bucket</th>
                  <th className="px-3 py-2 font-medium">Score</th>
                  <th className="px-3 py-2 font-medium">Progress</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {group.rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-4 text-text-secondary">No participants yet.</td>
                  </tr>
                ) : (
                  group.rows.map((row) => (
                    <tr key={row.id} className="border-b border-white/5">
                      <td className="px-3 py-2 font-medium">{row.playerName ?? "—"}</td>
                      <td className="px-3 py-2 font-mono text-text-secondary">{row.rollNumber ?? "—"}</td>
                      <td className="px-3 py-2 text-text-secondary">{row.bucket}</td>
                      <td className="px-3 py-2 font-mono">{provisionalScoreDisplay(group.eventSlug, row.score)}</td>
                      <td className="px-3 py-2 font-mono">{row.progress.completed}/{row.progress.total}</td>
                      <td className="px-3 py-2 text-text-secondary">{resultStateLabel({ final: false })}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Final results</h2>
        <Link href="/api/admin/results/export" className="text-sm text-accent underline">
          Export all results CSV
        </Link>
      </div>
      {groups.size === 0 && (
        <Card><p className="text-text-secondary">No final results yet. Results appear when a session ends.</p></Card>
      )}
      {[...groups.entries()].map(([sessionId, group]) => (
        <Card key={sessionId}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">{group.eventName}</h2>
              <p className="text-sm text-text-secondary">
                {group.rows.filter((r) => r.status === "pending").length} pending · {group.rows.length} total
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/api/admin/results/export?sessionId=${sessionId}`} className="text-sm text-accent underline">
                Export CSV
              </Link>
              <form action={recomputeResultsAction}>
                <input type="hidden" name="sessionId" value={sessionId} />
                <Button type="submit">Recompute</Button>
              </form>
              <form action={publishSessionResultsAction}>
                <input type="hidden" name="sessionId" value={sessionId} />
                <Button type="submit">Publish all</Button>
              </form>
            </div>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-text-secondary">
                  <th className="px-3 py-2 font-medium">Rank</th>
                  <th className="px-3 py-2 font-medium">Player</th>
                  <th className="px-3 py-2 font-medium">Score</th>
                  <th className="px-3 py-2 font-medium">Progress</th>
                  <th className="px-3 py-2 font-medium">Time</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">State</th>
                  <th className="px-3 py-2 font-medium">Remarks</th>
                  <th className="px-3 py-2 font-medium">Details</th>
                  <th className="px-3 py-2 font-medium">Save</th>
                </tr>
              </thead>
              <tbody>
                {group.rows.map((result) => (
                  <tr key={result.id} className="border-b border-white/5">
                    <td className="px-3 py-2 text-text-secondary">#{result.rank ?? "-"}</td>
                    <td className="px-3 py-2 font-medium">{result.participant.player.playerName}</td>
                    <td className="px-3 py-2">
                      <form id={`result-form-${result.id}`} action={updateResultAction}>
                        <input type="hidden" name="id" value={result.id} />
                        <Input
                          form={`result-form-${result.id}`}
                          name="totalScore"
                          type="number"
                          min="0"
                          defaultValue={result.totalScore}
                          aria-label="Score"
                        />
                      </form>
                    </td>
                    <td className="px-3 py-2 text-text-secondary">—</td>
                    <td className="px-3 py-2 text-text-secondary">{result.timeTakenMs} ms</td>
                    <td className="px-3 py-2">
                      <select
                        form={`result-form-${result.id}`}
                        name="status"
                        defaultValue={result.status}
                        aria-label="Status"
                        className="rounded-md border border-white/10 bg-background-secondary px-2 py-2 text-sm"
                      >
                        <option value="pending">pending</option>
                        <option value="reviewed">reviewed</option>
                        <option value="published">published</option>
                      </select>
                    </td>
                    <td className="px-3 py-2 text-text-secondary">
                      {resultStateLabel({ final: true, status: result.status, publishedAt: result.publishedAt })}
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        form={`result-form-${result.id}`}
                        name="remarks"
                        defaultValue={result.remarks || ""}
                        aria-label="Remarks"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Link className="text-sm text-accent underline" href={`/admin/results/${result.id}`}>Details</Link>
                    </td>
                    <td className="px-3 py-2">
                      <Button form={`result-form-${result.id}`} type="submit">Save</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}
    </main>
  );
}
