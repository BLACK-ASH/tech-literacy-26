import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import {
  createChallengeAction,
  deleteChallengeAction,
  createQuizQuestionAction,
  deleteQuizQuestionAction,
  createTypingPassageAction,
  deleteTypingPassageAction,
  upsertScoringConfigAction,
} from "../actions";

export const dynamic = "force-dynamic";

const textareaClass =
  "w-full rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-accent";

export default async function AdminChallengesPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const [events, challenges, questions, passages] = await Promise.all([
    prisma.event.findMany({ orderBy: { name: "asc" } }),
    prisma.challenge.findMany({ include: { event: { select: { name: true } }, testCases: true }, orderBy: { createdAt: "desc" }, take: 200 }),
    prisma.quizQuestion.findMany({ include: { event: { select: { name: true } } }, orderBy: { order: "asc" }, take: 200 }),
    prisma.typingPassage.findMany({ include: { event: { select: { name: true } } }, orderBy: { order: "asc" }, take: 200 }),
  ]);

  const eventOptions = events.map((event) => (
    <option key={event.id} value={event.id}>{event.name}</option>
  ));

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Challenges & Scoring</h1>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Create Challenge</h2>
        <form action={createChallengeAction} className="grid gap-3">
          <select name="eventId" className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary" required>
            <option value="">Select event</option>
            {eventOptions}
          </select>
          <Input name="title" placeholder="Title" required />
          <Input name="type" placeholder="Type (code/bughunt)" />
          <Input name="difficulty" placeholder="Difficulty" />
          <Input name="points" placeholder="Points" type="number" />
          <Input name="order" placeholder="Order" type="number" />
          <textarea name="description" placeholder="Description" className={textareaClass} />
          <textarea name="testCases" placeholder='Test cases JSON array: [{"kind":"public","input":"...","expectedOutput":"..."}]' className={textareaClass} />
          <Button type="submit">Create Challenge</Button>
        </form>
      </Card>

      <div className="space-y-3">
        {challenges.map((challenge) => (
          <Card key={challenge.id}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold">{challenge.title}</p>
                <p className="text-sm text-text-secondary">{challenge.event.name} · {challenge.type} · {challenge.points} pts · {challenge.testCases.length} tests</p>
              </div>
              <form action={deleteChallengeAction}>
                <input type="hidden" name="id" value={challenge.id} />
                <Button type="submit">Delete</Button>
              </form>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Create Quiz Question</h2>
        <form action={createQuizQuestionAction} className="grid gap-3">
          <select name="eventId" className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary" required>
            <option value="">Select event</option>
            {eventOptions}
          </select>
          <textarea name="text" placeholder="Question text" required className={textareaClass} />
          <textarea name="options" placeholder='Options JSON array or one per line' className={textareaClass} />
          <Input name="correctOption" placeholder="Correct option" />
          <Input name="points" placeholder="Points" type="number" />
          <Input name="order" placeholder="Order" type="number" />
          <Button type="submit">Create Question</Button>
        </form>
      </Card>

      <div className="space-y-3">
        {questions.map((question) => (
          <Card key={question.id}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold">{question.text}</p>
                <p className="text-sm text-text-secondary">{question.event.name} · {question.points} pts</p>
              </div>
              <form action={deleteQuizQuestionAction}>
                <input type="hidden" name="id" value={question.id} />
                <Button type="submit">Delete</Button>
              </form>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Create Typing Passage</h2>
        <form action={createTypingPassageAction} className="grid gap-3">
          <select name="eventId" className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary" required>
            <option value="">Select event</option>
            {eventOptions}
          </select>
          <textarea name="text" placeholder="Passage text" required className={textareaClass} />
          <Input name="order" placeholder="Order" type="number" />
          <Button type="submit">Create Passage</Button>
        </form>
      </Card>

      <div className="space-y-3">
        {passages.map((passage) => (
          <Card key={passage.id}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold line-clamp-2">{passage.text}</p>
                <p className="text-sm text-text-secondary">{passage.event.name}</p>
              </div>
              <form action={deleteTypingPassageAction}>
                <input type="hidden" name="id" value={passage.id} />
                <Button type="submit">Delete</Button>
              </form>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Scoring Config</h2>
        <form action={upsertScoringConfigAction} className="grid gap-3 md:grid-cols-3">
          <select name="eventId" className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary" required>
            <option value="">Select event</option>
            {eventOptions}
          </select>
          <Input name="partialCreditMode" placeholder="Partial credit mode" defaultValue="ratio" />
          <Input name="penaltyPerFailure" placeholder="Penalty per failure" type="number" defaultValue="2" />
          <Input name="quizNegativeMarking" placeholder="Quiz negative marking" type="number" defaultValue="0" />
          <Input name="timeTieBreak" placeholder="Time tie break" defaultValue="asc" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="leaderboardVisible" /> Leaderboard visible
          </label>
          <Button type="submit">Save Scoring Config</Button>
        </form>
      </Card>
    </main>
  );
}