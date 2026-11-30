"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { Card, Button } from "./ui";
import { registerDraftFlush } from "./session-guard";

type Challenge = {
  id: string;
  title: string;
  description: string;
  difficulty: string | null;
  points: number;
  languageConfig: unknown;
  content: unknown;
  sampleTests: { id: string; input: string; expectedOutput: string }[];
};

const DEFAULT_LANGUAGES = ["javascript", "python", "cpp", "java"];

export function ArenaClient({
  sessionId,
  challenges,
}: {
  sessionId: string;
  challenges: Challenge[];
}) {
  const [selectedId, setSelectedId] = useState(challenges[0]?.id || "");
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const live = useRef({ code, language, selectedId });
  const restored = useRef("");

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
    fetch(`/api/arena/${sessionId}/draft?scope=${encodeURIComponent(`code:${selectedId}`)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !data.data) return;
        setCode(typeof data.data.code === "string" ? data.data.code : "");
        setLanguage(typeof data.data.language === "string" ? data.data.language : "javascript");
      })
      .catch(() => undefined)
      .finally(() => { if (!cancelled) restored.current = selectedId; });
    return () => { cancelled = true; };
  }, [sessionId, selectedId]);

  useEffect(() => {
    if (restored.current !== selectedId) return;
    const timer = setTimeout(() => saveDraft(selectedId, code, language), 600);
    return () => clearTimeout(timer);
  }, [sessionId, selectedId, code, language, saveDraft]);

  const challenge = challenges.find((c) => c.id === selectedId);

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
      setResult(`Passed ${data.passed}/${data.total} · Score delta ${data.scoreDelta}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <p className="app-stage__eyebrow">DIGITAL ARENA / CODE</p>
      <h1 className="app-stage__title">{challenge?.title ?? "Code Arena"}</h1>
      <div className="app-stage__actions mt-6">
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          {challenges.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title} ({c.points} pts)
            </option>
          ))}
        </select>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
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
      </div>

      {challenge && (
        <Card className="app-stage__panel mt-6 max-w-3xl">
          <p className="app-stage__eyebrow">{challenge.difficulty ?? "Challenge"}</p>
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
            onChange={(value) => setCode(value || "")}
            theme="vs-dark"
          />
        </Card>
        <Card className="app-stage__panel">
          <p className="app-stage__eyebrow">Output</p>
          <pre className="mt-2 whitespace-pre-wrap text-sm text-text-secondary">{output || "Run to see results."}</pre>
          {result && <p className="mt-3 font-medium">{result}</p>}
        </Card>
      </div>
    </div>
  );
}