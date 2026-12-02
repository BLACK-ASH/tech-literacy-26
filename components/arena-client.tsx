"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { Card, Button } from "./ui";
import { registerDraftFlush } from "./session-guard";
import { FinishArena } from "./finish-arena";
import { roundOf } from "@/lib/arena-rounds";

type Challenge = {
  id: string;
  title: string;
  description: string;
  difficulty: string | null;
  points: number;
  order: number;
  languageConfig: unknown;
  content: unknown;
  sampleTests: { id: string; input: string; expectedOutput: string }[];
};

type ChallengeContent = {
  starterCode?: Record<string, string>;
  faultyCode?: Record<string, string>;
};

const DEFAULT_LANGUAGES = ["javascript", "python", "cpp", "java"];

function initialCode(challenge: Challenge | undefined, language: string) {
  if (!challenge) return "";
  const content = (challenge.content ?? {}) as ChallengeContent;
  return content.starterCode?.[language] ?? content.faultyCode?.[language] ?? "";
}

export function ArenaClient({
  sessionId,
  rounds,
  completedChallengeIds,
}: {
  sessionId: string;
  rounds: Challenge[][];
  completedChallengeIds: string[];
}) {
  const challenges = useMemo(() => rounds.flat(), [rounds]);
  const challengesRef = useRef(challenges);
  const userEditedRef = useRef(false);
  useEffect(() => {
    challengesRef.current = challenges;
  }, [challenges]);
  const [selectedId, setSelectedId] = useState(challenges[0]?.id || "");
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [completed, setCompleted] = useState<Set<string>>(() => new Set(completedChallengeIds));
  const live = useRef({ code, language, selectedId });
  const restored = useRef("");
  const resetDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => { live.current = { code, language, selectedId }; }, [code, language, selectedId]);

  const saveDraft = useCallback(async (id: string, nextCode: string, nextLanguage: string) => {
    if (!id) return;
    await fetch(`/api/arena/${sessionId}/draft`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: `code:${id}`, data: { code: nextCode, language: nextLanguage } }),
    }).catch(() => undefined);
  }, [sessionId]);

  useEffect(() => registerDraftFlush(() => saveDraft(live.current.selectedId, live.current.code, live.current.language)), [saveDraft]);

  useEffect(() => {
    let cancelled = false;
    restored.current = "";
    userEditedRef.current = false;
    const selected = challengesRef.current.find((c) => c.id === selectedId);
    fetch(`/api/arena/${sessionId}/draft?scope=${encodeURIComponent(`code:${selectedId}`)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || userEditedRef.current) return;
        if (typeof data.data?.code === "string") {
          setCode(data.data.code);
          setLanguage(typeof data.data.language === "string" ? data.data.language : "javascript");
          return;
        }
        setCode(initialCode(selected, "python"));
        setLanguage("python");
      })
      .catch(() => {
        if (!cancelled && !userEditedRef.current) setCode(initialCode(selected, "python"));
      })
      .finally(() => { if (!cancelled) restored.current = selectedId; });
    return () => { cancelled = true; };
  }, [sessionId, selectedId]);

  useEffect(() => {
    if (restored.current !== selectedId) return;
    const timer = setTimeout(() => saveDraft(selectedId, code, language), 600);
    return () => clearTimeout(timer);
  }, [sessionId, selectedId, code, language, saveDraft]);

  const challenge = challenges.find((c) => c.id === selectedId);

  function changeLanguage(nextLanguage: string) {
    userEditedRef.current = true;
    setLanguage(nextLanguage);
    if (!code.trim()) setCode(initialCode(challenge, nextLanguage));
  }

  function resetCode() {
    if (!challenge) return;
    resetDialogRef.current?.showModal();
  }

  function confirmReset() {
    if (!challenge) return;
    userEditedRef.current = true;
    setCode(initialCode(challenge, language));
    setOutput("");
    setResult(null);
    resetDialogRef.current?.close();
  }

  const activeRound = challenge ? roundOf(challenge.order) : 1;
  const roundChallenges = rounds[activeRound - 1] ?? [];
  const completedInRound = roundChallenges.filter((item) => completed.has(item.id)).length;

  const supported = Array.isArray(challenge?.languageConfig)
    ? (challenge!.languageConfig as string[])
    : DEFAULT_LANGUAGES;

  async function runCode() {
    if (!challenge) return;
    setRunning(true);
    setOutput("");
    try {
      const res = await fetch(`/api/arena/${sessionId}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId: challenge.id, language, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOutput(data.error || "Run failed");
        return;
      }
      const lines = (data.results || []).map((r: { passed: boolean; input: string; expectedOutput: string; actualOutput: string; status: string; error?: string }) => {
        return `${r.passed ? "PASS" : "FAIL"} | input: ${r.input} | expected: ${r.expectedOutput} | actual: ${r.actualOutput}${r.error ? " | error: " + r.error : ""}`;
      });
      setOutput(lines.join("\n") || "No sample tests");
    } finally {
      setRunning(false);
    }
  }

  async function submitCode() {
    if (!challenge) return;
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch(`/api/arena/${sessionId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId: challenge.id, language, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult(data.error || "Submit failed");
        return;
      }
      setCompleted((previous) => new Set(previous).add(challenge.id));
      setResult(`Passed ${data.passed}/${data.total}`);
    } finally {
      setSubmitting(false);
    }
  }

  const remaining = challenges.filter((item) => !completed.has(item.id)).length;

  return (
    <div>
      <p className="app-stage__eyebrow">DIGITAL ARENA / CODE</p>
      <h1 className="app-stage__title">{challenge?.title ?? "Code Arena"}</h1>

      <div className="app-stage__actions mt-6">
        {rounds.map((round, index) => (
          <Button
            key={index}
            type="button"
            onClick={() => round[0] && setSelectedId(round[0].id)}
            disabled={round.length === 0}
          >
            Round {index + 1} · {round.filter((item) => completed.has(item.id)).length}/{round.length}
          </Button>
        ))}
      </div>

      <div className="app-stage__actions mt-4">
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          {rounds.map((round, index) => (
            <optgroup key={index} label={`Round ${index + 1}`}>
              {round.map((c) => (
                <option key={c.id} value={c.id}>
                  {completed.has(c.id) ? "✓ " : ""}{c.title} ({c.points} pts)
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <select
          value={language}
          onChange={(e) => changeLanguage(e.target.value)}
        >
          {supported.map((lang) => (
            <option key={lang} value={lang}>{lang}</option>
          ))}
        </select>
        <Button onClick={runCode} disabled={running || submitting}>
          {running ? "Running..." : "Run"}
        </Button>
        <Button onClick={submitCode} disabled={running || submitting}>
          {submitting ? "Submitting..." : "Submit"}
        </Button>
        <Button onClick={resetCode} disabled={running || submitting || !challenge} title="Restore the challenge template">
          Reset
        </Button>
      </div>

      {challenge && (
        <Card className="app-stage__panel mt-6 max-w-3xl">
          <p className="app-stage__eyebrow">Round {activeRound} · {challenge.difficulty ?? "Challenge"} · {completedInRound}/{roundChallenges.length} submitted</p>
          <h2 className="mt-2">{challenge.title}</h2>
          <p className="mt-3 text-sm text-text-secondary">{challenge.description}</p>
          {challenge.sampleTests.length > 0 && (
            <div className="mt-4 text-sm">
              <p className="app-stage__eyebrow">Sample tests</p>
              {challenge.sampleTests.map((t) => (
                <p key={t.id} className="mt-1 text-text-secondary">Input: {t.input} · Expected: {t.expectedOutput}</p>
              ))}
            </div>
          )}
        </Card>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="app-stage__panel overflow-hidden">
          <Editor
            height="420px"
            language={language === "cpp" ? "cpp" : language === "js" ? "javascript" : language}
            value={code}
            onChange={(value) => {
              userEditedRef.current = true;
              setCode(value || "");
            }}
            theme="vs-dark"
          />
        </Card>
        <Card className="app-stage__panel">
          <p className="app-stage__eyebrow">Output</p>
          <pre className="mt-2 whitespace-pre-wrap text-sm text-text-secondary">{output || "Run to see results."}</pre>
          {result && <p className="mt-3 font-medium">{result}</p>}
        </Card>
      </div>

      <FinishArena sessionId={sessionId} ready={remaining === 0} remaining={remaining} />

      <dialog
        ref={resetDialogRef}
        aria-labelledby="reset-dialog-title"
        aria-describedby="reset-dialog-description"
        className="m-auto w-[min(90vw,28rem)] rounded-lg border border-white/10 bg-background-secondary p-6 text-text-primary shadow-2xl backdrop:bg-black/70"
      >
        <h2 id="reset-dialog-title" className="text-lg font-semibold">Reset to template?</h2>
        <p id="reset-dialog-description" className="mt-2 text-sm text-text-secondary">
          Your current code will be replaced with the challenge template for the selected language.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => resetDialogRef.current?.close()}
            className="rounded-md border border-white/15 px-4 py-2 text-sm font-medium text-text-secondary transition hover:text-text-primary"
          >
            Cancel
          </button>
          <Button type="button" onClick={confirmReset}>
            Reset
          </Button>
        </div>
      </dialog>
    </div>
  );
}
