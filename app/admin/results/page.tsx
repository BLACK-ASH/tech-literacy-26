import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import { publishSessionResultsAction, recomputeResultsAction, updateResultAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminResultsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const results = await prisma.result.findMany({
    include: {
      participant: { include: { player: true } },
      session: { include: { event: true } },
    },
    orderBy: [{ rank: "asc" }, { totalScore: "desc" }],
  });

  const groups = new Map<string, { eventName: string; rows: typeof results }>();
  for (const result of results) {
    const group = groups.get(result.sessionId) || { eventName: result.session.event.name, rows: [] };
    group.rows.push(result);
    groups.set(result.sessionId, group);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Results Review</h1>
      {groups.size === 0 && (
        <Card><p className="text-text-secondary">No results yet. Results appear when a session ends.</p></Card>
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
            <div className="flex gap-2">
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
          <div className="mt-4 space-y-2">
            {group.rows.map((result) => (
              <form
                key={result.id}
                action={updateResultAction}
                className="grid grid-cols-2 items-center gap-2 border-t border-white/10 py-2 text-sm md:grid-cols-7"
              >
                <input type="hidden" name="id" value={result.id} />
                <span className="text-text-secondary">#{result.rank ?? "-"}</span>
                <span className="font-medium">{result.participant.player.playerName}</span>
                <Input name="totalScore" type="number" min="0" defaultValue={result.totalScore} aria-label="Score" />
                <span className="text-text-secondary">{result.timeTakenMs} ms</span>
                <select
                  name="status"
                  defaultValue={result.status}
                  aria-label="Status"
                  className="rounded-md border border-white/10 bg-background-secondary px-2 py-2 text-sm"
                >
                  <option value="pending">pending</option>
                  <option value="reviewed">reviewed</option>
                  <option value="published">published</option>
                </select>
                <Input name="remarks" defaultValue={result.remarks || ""} aria-label="Remarks" />
                <Button type="submit">Save</Button>
              </form>
            ))}
          </div>
        </Card>
      ))}
    </main>
  );
}
