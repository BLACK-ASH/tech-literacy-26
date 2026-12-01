import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { Card } from "@/components/ui";
import { resultBreakdown } from "@/lib/result-details";

export const dynamic = "force-dynamic";

export default async function PlayerResultDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const current = await getCurrentPlayer();
  if (!current) redirect("/login");
  const { id } = await params;

  const result = await prisma.result.findUnique({
    where: { id },
    include: {
      participant: { include: { player: true } },
      session: { include: { event: true } },
    },
  });

  if (
    !result ||
    result.participant.playerId !== current.profile.id ||
    result.status !== "published"
  ) {
    redirect("/dashboard");
  }

  const [challenges, submissions, quizAttempt, quizQuestions, typingAttempts] = await Promise.all([
    prisma.challenge.findMany({ where: { eventId: result.session.eventId }, select: { id: true, title: true } }),
    prisma.submission.findMany({ where: { sessionId: result.sessionId, participantId: result.participantId }, select: { challengeId: true, status: true, scoreDelta: true } }),
    prisma.quizAttempt.findFirst({ where: { sessionId: result.sessionId, participantId: result.participantId }, orderBy: { submittedAt: "desc" }, select: { answers: true, score: true } }),
    prisma.quizQuestion.findMany({ where: { eventId: result.session.eventId }, select: { id: true, correctOption: true } }),
    prisma.typingAttempt.findMany({ where: { sessionId: result.sessionId, participantId: result.participantId }, select: { passageId: true, wpm: true, accuracy: true } }),
  ]);

  const breakdown = resultBreakdown({
    challenges,
    submissions,
    quizAttempt,
    quizQuestions,
    typingAttempts,
  });

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="app-stage__eyebrow">PLAYER / RESULT</p>
          <h1 className="text-3xl font-bold">Result details</h1>
        </div>
        <Link className="text-sm text-accent underline" href="/dashboard">Back to dashboard</Link>
      </div>

      <Card>
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Event</th>
              <td className="px-3 py-2">{result.session.event.name}</td>
            </tr>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Score</th>
              <td className="px-3 py-2 font-mono">{result.totalScore}</td>
            </tr>
            <tr className="border-b border-white/10">
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Rank</th>
              <td className="px-3 py-2 font-mono">{result.rank ?? "-"}</td>
            </tr>
            <tr>
              <th scope="row" className="px-3 py-2 text-left text-xs uppercase tracking-wide text-text-secondary">Status</th>
              <td className="px-3 py-2">{result.status}</td>
            </tr>
          </tbody>
        </table>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Score breakdown</h2>
        <div className="mt-4 space-y-6">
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
            <p className="mt-2 text-sm text-text-secondary">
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
    </main>
  );
}
