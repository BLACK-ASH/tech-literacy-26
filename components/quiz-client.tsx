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
  const [currentRound, setCurrentRound] = useState(1);
  const [roundEnded, setRoundEnded] = useState(false);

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

  function questionsInRound(round: number) {
    return questions.filter((question) => roundOf(question.order) === round);
  }

  function isRoundComplete(round: number) {
    return questionsInRound(round).every((question) => Boolean(answers[question.id]));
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
    const nextPos = currentPos + 1;
    if (nextPos < currentRoundQuestions.length) {
      const nextQuestion = currentRoundQuestions[nextPos];
      const globalIndex = questions.findIndex((question) => question.id === nextQuestion.id);
      if (globalIndex >= 0) setQuestionIndex(globalIndex);
    }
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

  const roundNumbers = Array.from(new Set(questions.map((question) => roundOf(question.order)))).sort((a, b) => a - b);
  const maxRound = roundNumbers.length > 0 ? roundNumbers[roundNumbers.length - 1] : 1;
  const currentRoundQuestions = questionsInRound(currentRound);
  const currentQuestion = questions[questionIndex];
  const currentPos = currentRoundQuestions.findIndex((question) => question.id === currentQuestion?.id);
  const isCurrentRoundComplete = currentRoundQuestions.length > 0 && isRoundComplete(currentRound);

  useEffect(() => {
    if (isCurrentRoundComplete && !roundEnded && !finalized) {
      setRoundEnded(true);
    }
  }, [isCurrentRoundComplete, roundEnded, finalized]);

  useEffect(() => {
    if (currentQuestion && roundOf(currentQuestion.order) !== currentRound) {
      const firstIndex = questions.findIndex((question) => roundOf(question.order) === currentRound);
      if (firstIndex >= 0) setQuestionIndex(firstIndex);
    }
  }, [currentRound, currentQuestion, questions]);

  function goPrevious() {
    if (currentPos > 0) {
      const previousQuestion = currentRoundQuestions[currentPos - 1];
      const globalIndex = questions.findIndex((question) => question.id === previousQuestion.id);
      if (globalIndex >= 0) setQuestionIndex(globalIndex);
    }
  }

  function goNext() {
    if (currentPos < currentRoundQuestions.length - 1) {
      const nextQuestion = currentRoundQuestions[currentPos + 1];
      const globalIndex = questions.findIndex((question) => question.id === nextQuestion.id);
      if (globalIndex >= 0) setQuestionIndex(globalIndex);
    }
  }

  function advanceRound() {
    const nextRound = currentRound + 1;
    if (nextRound > maxRound) return;
    if (!isCurrentRoundComplete) return;
    setCurrentRound(nextRound);
    const firstIndex = questions.findIndex((question) => roundOf(question.order) === nextRound);
    if (firstIndex >= 0) setQuestionIndex(firstIndex);
    setRoundEnded(false);
  }

  const unanswered = questions.filter((question) => !answers[question.id]).length;
  const currentRoundAnswered = currentRoundQuestions.filter((question) => answers[question.id]).length;

  if (loading) return <div className="app-stage__panel">Loading questions...</div>;
  if (questions.length === 0) {
    return <div className="app-stage__panel" role="status">Quiz questions are unavailable for this session.</div>;
  }

  const options = Array.isArray(currentQuestion.options) ? currentQuestion.options : [];

  function questionStatus(question: Question) {
    if (question.id === currentQuestion?.id) return "current";
    if (answers[question.id]) return "attempted";
    if (later.has(question.id)) return "later";
    return "not-attempted";
  }

  function isLocked(question: Question) {
    const questionRound = roundOf(question.order);
    if (questionRound === currentRound) return !canAccessRound(questionRound);
    return true;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <aside className="app-stage__panel h-fit lg:sticky lg:top-6">
        <p className="app-stage__eyebrow">Questions</p>
        <div className="mt-3 grid grid-cols-5 gap-2 lg:grid-cols-3">
          {questions.map((question, index) => {
            const status = questionStatus(question);
            const locked = isLocked(question);
            return (
              <button
                key={question.id}
                type="button"
                onClick={() => {
                  if (!locked) setQuestionIndex(index);
                }}
                disabled={locked || finalized}
                aria-label={`Question ${index + 1}, ${status}${locked ? ", locked" : ""}`}
                className={`rounded-md border px-2 py-1 text-xs font-bold ${
                  status === "current"
                    ? "border-accent bg-accent text-white"
                    : status === "attempted"
                      ? "border-emerald-400 bg-emerald-500/30 text-emerald-100"
                      : status === "later"
                        ? "border-amber-400 bg-amber-500/30 text-amber-100"
                        : "border-white/20 bg-white/5 text-text-secondary"
                } ${locked ? "opacity-30" : ""}`}
              >
                {index + 1}
                <span className="ml-1 text-[8px] opacity-80">{status.slice(0,3)}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-text-secondary">
          {questions.filter((question) => answers[question.id]).length}/{questions.length} answered
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-wide">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-accent" />current</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-400" />attempted</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" />later</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-white/30" />not attempted</span>
        </div>
        <p className="mt-1 text-xs text-text-secondary">Previous round questions are blocked; one round at a time.</p>
      </aside>

      <div className="max-w-3xl">
        <p className="app-stage__eyebrow">DIGITAL ARENA / QUIZ</p>
        <p className="text-2xl font-black tracking-tight text-text-primary">Round {currentRound} of {maxRound}</p>
        <h1 className="app-stage__title">Tech Quiz Arena</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Question {currentPos >= 0 ? currentPos + 1 : 1} of {currentRoundQuestions.length} · Round {currentRound} · {currentQuestion.points} pts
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

        {roundEnded && (
          <Card className="app-stage__panel mt-4 border border-accent/40">
            <p className="text-lg font-black text-text-primary">Round {currentRound} complete</p>
            <p className="mt-1 text-sm text-text-secondary">
              {currentRoundAnswered}/{currentRoundQuestions.length} answered in this round.
            </p>
            {currentRound < maxRound ? (
              <div className="mt-3">
                <p className="text-sm text-text-secondary">
                  Review your answers, then accept to proceed to the next round.
                </p>
                <Button type="button" onClick={advanceRound} className="mt-3">
                  Next Round
                </Button>
              </div>
            ) : (
              <p className="mt-1 text-sm text-text-secondary">All rounds complete. Use Final Submit when ready.</p>
            )}
          </Card>
        )}

        <div className="app-stage__actions mt-6">
          <Button
            type="button"
            onClick={goPrevious}
            disabled={finalized || currentPos <= 0}
          >
            Previous
          </Button>
          <Button
            type="button"
            onClick={goNext}
            disabled={finalized || currentPos >= currentRoundQuestions.length - 1}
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
