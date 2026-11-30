import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import { firstParam } from "@/components/admin/data-table";
import { scoringFormValues } from "@/lib/admin-challenge-form";
import {
  createChallengeAction,
  updateChallengeAction,
  deleteChallengeAction,
  createQuizQuestionAction,
  updateQuizQuestionAction,
  deleteQuizQuestionAction,
  createTypingPassageAction,
  updateTypingPassageAction,
  deleteTypingPassageAction,
  upsertScoringConfigAction,
} from "../actions";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const textareaClass =
  "w-full rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-accent";
const selectClass =
  "rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary";
const challengeTypes = ["code", "bughunt", "quiz", "typing"];
const difficultyLevels = ["easy", "medium", "hard"];

function optionTexts(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

export default async function AdminChallengesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const query = await searchParams;
  const eventId = firstParam(query.eventId);
  const editChallenge = firstParam(query.editChallenge);
  const editQuestion = firstParam(query.editQuestion);
  const editPassage = firstParam(query.editPassage);

  const [events, challenges, questions, passages] = await Promise.all([
    prisma.event.findMany({ orderBy: { name: "asc" } }),
    prisma.challenge.findMany({
      include: { event: { select: { name: true } }, testCases: true },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.quizQuestion.findMany({
      include: { event: { select: { name: true } } },
      orderBy: { order: "asc" },
      take: 200,
    }),
    prisma.typingPassage.findMany({
      include: { event: { select: { name: true } } },
      orderBy: { order: "asc" },
      take: 200,
    }),
  ]);

  const scoringConfig = eventId
    ? await prisma.scoringConfig.findUnique({ where: { eventId } })
    : null;
  const scoring = scoringFormValues(scoringConfig);

  const selectedChallenge = challenges.find((row) => row.id === editChallenge) ?? null;
  const selectedQuestion = questions.find((row) => row.id === editQuestion) ?? null;
  const selectedPassage = passages.find((row) => row.id === editPassage) ?? null;
  const eventOptions = events.map((event) => (
    <option key={event.id} value={event.id}>{event.name}</option>
  ));
  const href = (params: Record<string, string>) => {
    const search = new URLSearchParams();
    if (eventId) search.set("eventId", eventId);
    for (const [key, value] of Object.entries(params)) search.set(key, value);
    return `/admin/challenges?${search.toString()}`;
  };

  const editingCases = selectedChallenge?.testCases.length
    ? selectedChallenge.testCases.map((testCase) => ({
        kind: testCase.kind,
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
      }))
    : [{ kind: "", input: "", expectedOutput: "" }];
  const editingOptions = optionTexts(selectedQuestion?.options);
  const optionRows = editingOptions.length ? editingOptions : [""];
  const currentCorrect = String(selectedQuestion?.correctOption ?? "");
  const correctIndex = editingOptions.indexOf(currentCorrect);
  const correctValue =
    correctIndex >= 0
      ? `option:${correctIndex}`
      : currentCorrect
        ? `raw:${currentCorrect}`
        : "";
  const challengeTypeOptions = [...new Set([...challengeTypes, selectedChallenge?.type])]
    .filter((value): value is string => Boolean(value));
  const difficultyOptions = [...new Set([...difficultyLevels, selectedChallenge?.difficulty])]
    .filter((value): value is string => Boolean(value));

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Challenges &amp; Scoring</h1>

      <Card aria-label="Create challenge">
        <h2 className="mb-3 text-lg font-semibold">Create challenge</h2>
        <form action={createChallengeAction} className="grid gap-3">
          <select name="eventId" className={selectClass} required>
            <option value="">Select event</option>
            {eventOptions}
          </select>
          <Input name="title" placeholder="Title" required />
          <select name="type" className={selectClass} defaultValue="code">
            {challengeTypes.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
          <select name="difficulty" className={selectClass} defaultValue="">
            <option value="">No difficulty</option>
            {difficultyLevels.map((level) => <option key={level} value={level}>{level}</option>)}
          </select>
          <Input name="points" placeholder="Points" type="number" defaultValue={100} />
          <Input name="order" placeholder="Order" type="number" defaultValue={0} />
          <textarea name="description" placeholder="Description" className={textareaClass} />
          <p className="text-sm text-text-secondary">Test cases (kind / input / expected output)</p>
          {[1, 2, 3].map((row) => (
            <div key={row} className="grid gap-2 md:grid-cols-3">
              <Input name={`testKind${row}`} placeholder="Kind (public/hidden)" />
              <Input name={`testInput${row}`} placeholder="Input" />
              <Input name={`testExpected${row}`} placeholder="Expected output" />
            </div>
          ))}
          <details>
            <summary className="cursor-pointer text-sm text-text-secondary">Advanced: raw test case JSON fallback</summary>
            <textarea name="testCases" placeholder='[{"kind":"public","input":"...","expectedOutput":"..."}]' className={textareaClass} />
          </details>
          <Button type="submit">Create Challenge</Button>
        </form>
      </Card>

      {selectedChallenge && (
        <Card aria-label="Edit challenge">
          <h2 className="mb-3 text-lg font-semibold">Edit challenge: {selectedChallenge.title}</h2>
          <form action={updateChallengeAction} className="grid gap-3">
            <input type="hidden" name="id" value={selectedChallenge.id} />
            <select name="eventId" className={selectClass} defaultValue={selectedChallenge.eventId} required>
              {eventOptions}
            </select>
            <Input name="title" defaultValue={selectedChallenge.title} required />
            <select name="type" className={selectClass} defaultValue={selectedChallenge.type}>
              {challengeTypeOptions.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            <select name="difficulty" className={selectClass} defaultValue={selectedChallenge.difficulty ?? ""}>
              <option value="">No difficulty</option>
              {difficultyOptions.map((level) => <option key={level} value={level}>{level}</option>)}
            </select>
            <Input name="points" type="number" defaultValue={selectedChallenge.points} />
            <Input name="order" type="number" defaultValue={selectedChallenge.order} />
            <textarea name="description" defaultValue={selectedChallenge.description} className={textareaClass} />
            <p className="text-sm text-text-secondary">Test cases (kind / input / expected output)</p>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="replaceTestCases" defaultChecked /> Replace test cases with the rows below
            </label>
            {editingCases.map((testCase, index) => (
              <div key={index} className="grid gap-2 md:grid-cols-3">
                <Input name={`testKind${index + 1}`} defaultValue={testCase.kind} placeholder="Kind" />
                <Input name={`testInput${index + 1}`} defaultValue={testCase.input} placeholder="Input" />
                <Input name={`testExpected${index + 1}`} defaultValue={testCase.expectedOutput} placeholder="Expected output" />
              </div>
            ))}
            <details>
              <summary className="cursor-pointer text-sm text-text-secondary">Advanced: raw test case JSON fallback</summary>
              <textarea name="testCases" placeholder='[{"kind":"public","input":"...","expectedOutput":"..."}]' className={textareaClass} />
            </details>
            <Button type="submit">Save Challenge</Button>
          </form>
          <div className="mt-3 flex items-center gap-3">
            <form action={deleteChallengeAction}>
              <input type="hidden" name="id" value={selectedChallenge.id} />
              <Button type="submit">Delete challenge</Button>
            </form>
            <Link href={href({})} className="text-sm text-text-secondary underline">Cancel</Link>
          </div>
        </Card>
      )}

      <Card aria-label="Create quiz question">
        <h2 className="mb-3 text-lg font-semibold">Create quiz question</h2>
        <form action={createQuizQuestionAction} className="grid gap-3">
          <select name="eventId" className={selectClass} required>
            <option value="">Select event</option>
            {eventOptions}
          </select>
          <textarea name="text" placeholder="Question text" required className={textareaClass} />
          {[1, 2, 3, 4].map((row) => (
            <Input key={row} name={`option${row}`} placeholder={`Option ${row}`} />
          ))}
          <select name="correctOption" className={selectClass} required>
            <option value="">Select correct option</option>
            {[0, 1, 2, 3].map((index) => (
              <option key={index} value={`option:${index}`}>Option {index + 1}</option>
            ))}
          </select>
          <Input name="points" placeholder="Points" type="number" defaultValue={1} />
          <Input name="order" placeholder="Order" type="number" defaultValue={0} />
          <details>
            <summary className="cursor-pointer text-sm text-text-secondary">Advanced: raw options JSON fallback</summary>
            <textarea name="options" placeholder='["Option A","Option B", ...]' className={textareaClass} />
          </details>
          <Button type="submit">Create Question</Button>
        </form>
      </Card>

      {selectedQuestion && (
        <Card aria-label="Edit quiz question">
          <h2 className="mb-3 text-lg font-semibold">Edit quiz question</h2>
          <form action={updateQuizQuestionAction} className="grid gap-3">
            <input type="hidden" name="id" value={selectedQuestion.id} />
            <select name="eventId" className={selectClass} defaultValue={selectedQuestion.eventId} required>
              {eventOptions}
            </select>
            <textarea name="text" defaultValue={selectedQuestion.text} required className={textareaClass} />
            {optionRows.map((option, index) => (
              <Input key={index} name={`option${index + 1}`} defaultValue={option} placeholder={`Option ${index + 1}`} />
            ))}
            <select name="correctOption" className={selectClass} defaultValue={correctValue} required>
              <option value="">Select correct option</option>
              {optionRows.map((option, index) => (
                <option key={index} value={`option:${index}`}>{`Option ${index + 1}`}{option ? ` — ${option}` : ""}</option>
              ))}
              {correctIndex < 0 && currentCorrect && (
                <option value={`raw:${currentCorrect}`}>{currentCorrect} (current)</option>
              )}
            </select>
            <Input name="points" type="number" defaultValue={selectedQuestion.points} />
            <Input name="order" type="number" defaultValue={selectedQuestion.order} />
            <details>
              <summary className="cursor-pointer text-sm text-text-secondary">Advanced: raw options JSON fallback</summary>
              <textarea name="options" defaultValue={JSON.stringify(editingOptions)} className={textareaClass} />
            </details>
            <Button type="submit">Save Question</Button>
          </form>
          <div className="mt-3 flex items-center gap-3">
            <form action={deleteQuizQuestionAction}>
              <input type="hidden" name="id" value={selectedQuestion.id} />
              <Button type="submit">Delete question</Button>
            </form>
            <Link href={href({})} className="text-sm text-text-secondary underline">Cancel</Link>
          </div>
        </Card>
      )}

      <Card aria-label="Create typing passage">
        <h2 className="mb-3 text-lg font-semibold">Create typing passage</h2>
        <form action={createTypingPassageAction} className="grid gap-3">
          <select name="eventId" className={selectClass} required>
            <option value="">Select event</option>
            {eventOptions}
          </select>
          <textarea name="text" placeholder="Passage text" required className={textareaClass} />
          <Input name="order" placeholder="Order" type="number" defaultValue={0} />
          <Button type="submit">Create Passage</Button>
        </form>
      </Card>

      {selectedPassage && (
        <Card aria-label="Edit typing passage">
          <h2 className="mb-3 text-lg font-semibold">Edit typing passage</h2>
          <form action={updateTypingPassageAction} className="grid gap-3">
            <input type="hidden" name="id" value={selectedPassage.id} />
            <select name="eventId" className={selectClass} defaultValue={selectedPassage.eventId} required>
              {eventOptions}
            </select>
            <textarea name="text" defaultValue={selectedPassage.text} required className={textareaClass} />
            <Input name="order" type="number" defaultValue={selectedPassage.order} />
            <Button type="submit">Save Passage</Button>
          </form>
          <div className="mt-3 flex items-center gap-3">
            <form action={deleteTypingPassageAction}>
              <input type="hidden" name="id" value={selectedPassage.id} />
              <Button type="submit">Delete passage</Button>
            </form>
            <Link href={href({})} className="text-sm text-text-secondary underline">Cancel</Link>
          </div>
        </Card>
      )}

      <Card aria-label="Challenge list" className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-text-primary">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-secondary">
                <th className="px-4 py-3">Challenge</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-4 py-3">Points</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {challenges.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-6 text-center text-text-secondary">No challenges yet.</td></tr>
              ) : (
                challenges.map((challenge) => (
                  <tr key={challenge.id} className="border-b border-white/5">
                    <td className="px-4 py-3">{challenge.title}</td>
                    <td className="px-4 py-3">{challenge.event.name}</td>
                    <td className="px-4 py-3">{challenge.type}</td>
                    <td className="px-4 py-3">{challenge.difficulty ?? "—"}</td>
                    <td className="px-4 py-3">{challenge.points}</td>
                    <td className="px-4 py-3">{challenge.order}</td>
                    <td className="px-4 py-3"><Link href={href({ editChallenge: challenge.id })} className="text-accent underline">Edit</Link></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card aria-label="Quiz question list" className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-text-primary">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-secondary">
                <th className="px-4 py-3">Question</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Points</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {questions.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-text-secondary">No quiz questions yet.</td></tr>
              ) : (
                questions.map((question) => (
                  <tr key={question.id} className="border-b border-white/5">
                    <td className="px-4 py-3">{question.text}</td>
                    <td className="px-4 py-3">{question.event.name}</td>
                    <td className="px-4 py-3">{question.points}</td>
                    <td className="px-4 py-3">{question.order}</td>
                    <td className="px-4 py-3"><Link href={href({ editQuestion: question.id })} className="text-accent underline">Edit</Link></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card aria-label="Typing passage list" className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-text-primary">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-secondary">
                <th className="px-4 py-3">Passage</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {passages.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-6 text-center text-text-secondary">No typing passages yet.</td></tr>
              ) : (
                passages.map((passage) => (
                  <tr key={passage.id} className="border-b border-white/5">
                    <td className="px-4 py-3 line-clamp-2">{passage.text}</td>
                    <td className="px-4 py-3">{passage.event.name}</td>
                    <td className="px-4 py-3">{passage.order}</td>
                    <td className="px-4 py-3"><Link href={href({ editPassage: passage.id })} className="text-accent underline">Edit</Link></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card aria-label="Scoring config">
        <h2 className="mb-3 text-lg font-semibold">Scoring config</h2>
        <form method="get" className="grid gap-3 md:grid-cols-3">
          <select name="eventId" className={selectClass} defaultValue={eventId} aria-label="Select scoring event">
            <option value="">Select event</option>
            {eventOptions}
          </select>
          <Button type="submit">Load config</Button>
        </form>
        {eventId ? (
          <form action={upsertScoringConfigAction} className="mt-4 grid gap-3 md:grid-cols-3">
            <input type="hidden" name="eventId" value={eventId} />
            <select name="partialCreditMode" className={selectClass} defaultValue={scoring.partialCreditMode}>
              <option value="ratio">ratio</option>
              <option value="all-or-nothing">all-or-nothing</option>
            </select>
            <Input name="penaltyPerFailure" type="number" defaultValue={scoring.penaltyPerFailure} />
            <Input name="quizNegativeMarking" type="number" defaultValue={scoring.quizNegativeMarking} />
            <select name="timeTieBreak" className={selectClass} defaultValue={scoring.timeTieBreak}>
              <option value="asc">asc</option>
              <option value="desc">desc</option>
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="leaderboardVisible" defaultChecked={scoring.leaderboardVisible} /> Leaderboard visible
            </label>
            <Button type="submit">Save Scoring Config</Button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-text-secondary">Select an event to load or save its scoring config.</p>
        )}
      </Card>
    </main>
  );
}
