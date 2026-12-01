"use client";

import { useEffect, useState } from "react";
import { Card, Button } from "./ui";
import { FinishArena } from "./finish-arena";
import { roundOf } from "@/lib/arena-rounds";

type Question = { id: string; text: string; options: string[] | unknown; points: number; order: number };

export function QuizClient({ sessionId }: { sessionId: string }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [later, setLater] = useState<Set<string>>(new Set());
  const [finalized, setFinalized] = useState(false);
  const [status, setStatus] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/arena/${sessionId}/quiz`)
      .then((r) => r.json())
      .then((data) => {
        setQuestions(data.questions || []);
        setAnswers(data.savedAnswers || {});
        setFinalized(Boolean(data.finalized));
      })
      .finally(() => setLoading(false));
  }, [sessionId]);

  async function saveAnswers(next: Record<string, string>) {
    await fetch(`/api/arena/${sessionId}/quiz/autosave`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: next }),
    });
  }

  function roundQuestions(round: number) {
    return questions.filter((question) => roundOf(question.order) === round);
  }

  function isRoundComplete(round: number) {
    return roundQuestions(round).every((question) => Boolean(answers[question.id]));
  }

  function canAccessRound(round: number) {
    for (let previous = 1; previous < round; previous += 1) {
      if (!isRoundComplete(previous)) return false;
    }
    return true;
  }

  function select(qid: string, option: string) {
    if (finalized) return;
    const next = { ...answers, [qid]: option };
    setAnswers(next);
    setLater((previous) => {
      const updated = new Set(previous);
      updated.delete(qid);
      return updated;
    });
    saveAnswers(next);
  }

  function markLater() {
    if (finalized || !currentQuestion) return;
    setLater((previous) => new Set(previous).add(currentQuestion.id));
    let nextIndex = questionIndex + 1;
    while (
      nextIndex < questions.length &&
      (Boolean(answers[questions[nextIndex].id]) || !canAccessRound(roundOf(questions[nextIndex].order)))
    ) {
      nextIndex += 1;
    }
    if (nextIndex < questions.length) setQuestionIndex(nextIndex);
  }

  async function submit() {
    const res = await fetch(`/api/arena/${sessionId}/quiz/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    });
    const data = await res.json();
    if (res.ok) {
      setFinalized(true);
      setStatus("Finalized.");
    } else {
      setStatus(data.error || "Submit failed");
    }
  }

  const unanswered = questions.filter((question) => !answers[question.id]).length;
  const currentQuestion = questions[questionIndex];
  const currentRound = currentQuestion ? roundOf(currentQuestion.order) : 1;
  const canGoNext =
    questionIndex < questions.length - 1 &&
    canAccessRound(roundOf(questions[questionIndex + 1].order));
  const canGoPrevious = questionIndex > 0;

  if (loading) return <div className="app-stage__panel">Loading questions...</div>;
  if (questions.length === 0) {
    return <div className="app-stage__panel" role="status">Quiz questions are unavailable for this session.</div>;
  }

  const options = Array.isArray(currentQuestion.options) ? currentQuestion.options : [];

  function questionStatus(question: Question, index: number) {
    if (index === questionIndex) return "current";
    if (answers[question.id]) return "answered";
    if (later.has(question.id)) return "later";
    return "unanswered";
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <aside className="app-stage__panel h-fit lg:sticky lg:top-6">
        <p className="app-stage__eyebrow">Questions</p>
        <div className="mt-3 grid grid-cols-5 gap-2 lg:grid-cols-3">
          {questions.map((question, index) => {
            const status = questionStatus(question, index);
            const locked = !canAccessRound(roundOf(question.order));
            return (
              <button
                key={question.id}
                type="button"
                onClick={() => {
                  if (!locked) setQuestionIndex(index);
                }}
                disabled={locked}
                aria-label={`Question ${index + 1}, ${status}${locked ? ", locked" : ""}`}
                className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                  status === "current"
                    ? "border-accent bg-accent/20 text-white"
                    : status === "answered"
                      ? "border-emerald-400/40 bg-emerald-950/30 text-emerald-200"
                      : status === "later"
                        ? "border-amber-400/40 bg-amber-950/30 text-amber-200"
                        : "border-white/10 text-text-secondary"
                } ${locked ? "opacity-40" : ""}`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-text-secondary">
          {questions.filter((question) => answers[question.id]).length}/{questions.length} answered
        </p>
        <p className="mt-1 text-xs text-text-secondary">Status: answered, later, current, unanswered</p>
      </aside>

      <div className="max-w-3xl">
        <p className="app-stage__eyebrow">DIGITAL ARENA / QUIZ</p>
        <h1 className="app-stage__title">Tech Quiz Arena</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Question {questionIndex + 1} of {questions.length} · Round {currentRound} · {currentQuestion.points} pts
        </p>

        <Card className="app-stage__panel mt-6">
          <p className="text-2xl font-semibold leading-snug">{currentQuestion.text}</p>
          <div className="mt-6 space-y-3">
            {options.map((opt, idx) => (
              <label key={idx} className="flex items-center gap-3 text-base">
                <input
                  type="radio"
                  name={currentQuestion.id}
                  checked={answers[currentQuestion.id] === String(opt)}
                  onChange={() => select(currentQuestion.id, String(opt))}
                  disabled={finalized}
                />
                {String(opt)}
              </label>
            ))}
          </div>
        </Card>

        <div className="app-stage__actions mt-6">
          <Button
            type="button"
            onClick={() => setQuestionIndex((index) => Math.max(0, index - 1))}
            disabled={!canGoPrevious}
          >
            Previous
          </Button>
          <Button
            type="button"
            onClick={() => setQuestionIndex((index) => Math.min(questions.length - 1, index + 1))}
            disabled={!canGoNext}
          >
            Next
          </Button>
          <Button
            type="button"
            onClick={markLater}
            disabled={finalized || Boolean(answers[currentQuestion.id])}
          >
            Later
          </Button>
          {!finalized && unanswered === 0 && (
            <Button onClick={submit}>Final Submit</Button>
          )}
        </div>
        {status && <p className="mt-3 text-sm text-text-secondary">{status}</p>}

        <FinishArena sessionId={sessionId} ready={finalized} remaining={finalized ? 0 : unanswered} />
      </div>
    </div>
  );
}