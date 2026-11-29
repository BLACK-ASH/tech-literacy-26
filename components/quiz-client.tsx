"use client";

import { useEffect, useState } from "react";
import { Card, Button } from "./ui";

type Question = { id: string; text: string; options: string[] | unknown; points: number; order: number };

export function QuizClient({ sessionId }: { sessionId: string }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finalized, setFinalized] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetch(`/api/arena/${sessionId}/quiz`)
      .then((r) => r.json())
      .then((data) => {
        setQuestions(data.questions || []);
        setAnswers(data.savedAnswers || {});
        setFinalized(Boolean(data.finalized));
        setScore(data.score ?? null);
      });
  }, [sessionId]);

  async function saveAnswers(next: Record<string, string>) {
    await fetch(`/api/arena/${sessionId}/quiz/autosave`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: next }),
    });
  }

  function select(qid: string, option: string) {
    if (finalized) return;
    const next = { ...answers, [qid]: option };
    setAnswers(next);
    saveAnswers(next);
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
      setScore(data.score);
      setStatus(`Finalized. Score: ${data.score}`);
    } else {
      setStatus(data.error || "Submit failed");
    }
  }

  return (
    <div className="max-w-4xl">
      <p className="app-stage__eyebrow">DIGITAL ARENA / QUIZ</p>
      <h1 className="app-stage__title">Tech Quiz Arena</h1>
      <div className="mt-8 space-y-4">
        {questions.map((q, index) => {
          const options = Array.isArray(q.options) ? q.options : [];
          return (
            <Card key={q.id} className="app-stage__panel">
              <p className="app-stage__eyebrow">Question {index + 1} · {q.points} pts</p>
              <p className="mt-2 font-semibold">{q.text}</p>
              <div className="mt-3 space-y-2">
                {options.map((opt, idx) => (
                  <label key={idx} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={q.id}
                      checked={answers[q.id] === String(opt)}
                      onChange={() => select(q.id, String(opt))}
                      disabled={finalized}
                    />
                    {String(opt)}
                  </label>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
      <div className="app-stage__actions mt-6">
        {!finalized && (
          <Button onClick={submit}>Final Submit</Button>
        )}
        {score !== null && <span className="app-stage__chip">Score: {score}</span>}
      </div>
      {status && <p className="mt-3 text-sm text-text-secondary">{status}</p>}
    </div>
  );
}