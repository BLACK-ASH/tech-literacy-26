import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { resultStateLabel } from "@/lib/admin-session-monitor";
import { resultBreakdown } from "@/lib/result-details";
import { Button, Card, Input } from "@/components/ui";
import { recomputeResultsAction, setResultPublishAction, updateResultAction } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminResultDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");
  const { id } = await params;
  const result = await prisma.result.findUnique({
    where: { id },
    include: {
      participant: { include: { player: true } },
      session: { include: { event: true } },
    },
  });
  if (!result) redirect("/admin/results");

  const sessionResults = await prisma.result.findMany({
    where: { sessionId: result.sessionId },
    include: { participant: { include: { player: true } } },
    orderBy: [{ totalScore: "desc" }, { rank: "asc" }],
  });

  const [challenges, submissions, quizAttempt, quizQuestions, typingAttempts] = await Promise.all([
    prisma.challenge.findMany({ where: { eventId: result.session.eventId }, select: { id: true, title: true } }),
    prisma.submission.findMany({ where: { sessionId: result.sessionId, participantId: result.participantId }, select: { challengeId: true, status: true, scoreDelta: true } }),
    prisma.quizAttempt.findFirst({ where: { sessionId: result.sessionId, participantId: result.participantId }, orderBy: { submittedAt: "desc" }, select: { answers: true, score: true } }),
    prisma.quizQuestion.findMany({ where: { eventId: result.session.eventId }, select: { id: true, correctOption: true } }),
    prisma.typingAttempt.findMany({ where: { sessionId: result.sessionId, participantId: result.participantId }, select: { passageId: true, wpm: true, accuracy: true } }),
  ]);
  const breakdown = resultBreakdown({ challenges, submissions, quizAttempt, quizQuestions, typingAttempts });

  const state = resultStateLabel({ final: true, status: result.status, publishedAt: result.publishedAt });

  return (
    <main className="mx-auto max-w-4xl px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Result details</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Review this result before publishing it.
          </p>
        </div>
        <Link className="text-sm text-accent underline" href="/admin/results">Back to results</Link>
      </div>

      <Card>
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Player</th>
              <td className="px-3 py-2 font-medium">{result.participant.player.playerName}</td>
            </tr>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Event</th>
              <td className="px-3 py-2">{result.session.event.name}</td>
            </tr>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Session</th>
              <td className="px-3 py-2 font-mono text-sm">{result.sessionId}</td>
            </tr>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Score</th>
              <td className="px-3 py-2 font-mono">{result.totalScore}</td>
            </tr>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Rank</th>
              <td className="px-3 py-2 font-mono">{result.rank ?? "-"}</td>
            </tr>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Time</th>
              <td className="px-3 py-2 font-mono">{result.timeTakenMs} ms</td>
            </tr>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Status</th>
              <td className="px-3 py-2">{result.status}</td>
            </tr>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Publication</th>
              <td className="px-3 py-2">{state}</td>
            </tr>
            <tr>
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Remarks</th>
              <td className="px-3 py-2">{result.remarks || "—"}</td>
            </tr>
          </tbody>
        </table>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Session results</h2>
        <p className="mt-1 text-sm text-text-secondary">Sorted by points.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-secondary">
                <th className="px-3 py-2 font-medium">Rank</th>
                <th className="px-3 py-2 font-medium">Player</th>
                <th className="px-3 py-2 font-medium">Score</th>
                <th className="px-3 py-2 font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {sessionResults.map((row) => (
                <tr
                  key={row.id}
                  className={row.id === result.id ? "border-b border-white/5 bg-white/5" : "border-b border-white/5"}
                >
                  <td className="px-3 py-2 font-mono">#{row.rank ?? "-"}</td>
                  <td className="px-3 py-2 font-medium">{row.participant.player.playerName}</td>
                  <td className="px-3 py-2 font-mono">{row.totalScore}</td>
                  <td className="px-3 py-2">
                    <Link className="text-sm text-accent underline" href={`/admin/results/${row.id}`}>Details</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Score breakdown</h2>
        <div className="mt-4 space-y-4 text-sm">
          <section>
            <h3 className="font-semibold">Challenges</h3>
            <table className="mt-2 w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-text-secondary">
                  <th className="px-3 py-2 font-medium">Challenge</th>
                  <th className="px-3 py-2 font-medium">Best score</th>
                  <th className="px-3 py-2 font-medium">Attempts</th>
                  <th className="px-3 py-2 font-medium">Passed</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.challenges.map((challenge) => (
                  <tr key={challenge.id} className="border-b border-white/5">
                    <td className="px-3 py-2">{challenge.title}</td>
                    <td className="px-3 py-2 font-mono">{challenge.bestScore}</td>
                    <td className="px-3 py-2 font-mono">{challenge.attempts}</td>
                    <td className="px-3 py-2">{challenge.passed ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section>
            <h3 className="font-semibold">Quiz</h3>
            <p className="mt-2 text-text-secondary">
              Correct: {breakdown.quiz.correct}/{breakdown.quiz.total} · Score: {breakdown.quiz.score ?? "-"}
            </p>
          </section>
          <section>
            <h3 className="font-semibold">Typing</h3>
            <table className="mt-2 w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-text-secondary">
                  <th className="px-3 py-2 font-medium">Passage</th>
                  <th className="px-3 py-2 font-medium">WPM</th>
                  <th className="px-3 py-2 font-medium">Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.typing.map((attempt) => (
                  <tr key={attempt.passageId} className="border-b border-white/5">
                    <td className="px-3 py-2 font-mono">{attempt.passageId}</td>
                    <td className="px-3 py-2 font-mono">{attempt.wpm.toFixed(1)}</td>
                    <td className="px-3 py-2 font-mono">{attempt.accuracy.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Review</h2>
        <form action={updateResultAction} className="mt-4 grid gap-4 md:grid-cols-3">
          <input type="hidden" name="id" value={result.id} />
          <label className="space-y-2 text-sm">
            <span className="text-text-secondary">Score</span>
            <Input name="totalScore" type="number" min="0" defaultValue={result.totalScore} />
          </label>
          <label className="space-y-2 text-sm">
            <span className="text-text-secondary">Status</span>
            <select
              name="status"
              defaultValue={result.status}
              className="w-full rounded-md border border-white/10 bg-background-secondary px-2 py-2 text-sm"
            >
              <option value="pending">pending</option>
              <option value="reviewed">reviewed</option>
              <option value="published">published</option>
            </select>
          </label>
          <label className="space-y-2 text-sm">
            <span className="text-text-secondary">Remarks</span>
            <Input name="remarks" defaultValue={result.remarks || ""} />
          </label>
          <div className="md:col-span-3">
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Publication</h2>
        <p className="mt-1 text-sm text-text-secondary">Current state: {state}</p>
        <form action={setResultPublishAction} className="mt-4">
          <input type="hidden" name="id" value={result.id} />
          <input
            type="hidden"
            name="publish"
            value={result.status === "published" && result.publishedAt ? "" : "on"}
          />
          <Button type="submit">{state === "PUBLISHED" ? "Unpublish" : "Publish"}</Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Recompute</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Recompute uses the stored attempts and submissions for this session.
        </p>
        <form action={recomputeResultsAction} className="mt-4">
          <input type="hidden" name="sessionId" value={result.sessionId} />
          <Button type="submit">Recompute session</Button>
        </form>
      </Card>
    </main>
  );
}
