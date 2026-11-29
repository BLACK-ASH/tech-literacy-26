"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Card, Button } from "./ui";
import { registerDraftFlush } from "./session-guard";

type Passage = { id: string; text: string; order: number };

export function TypingClient({ sessionId }: { sessionId: string }) {
  const [passages, setPassages] = useState<Passage[]>([]);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [start, setStart] = useState<number | null>(null);
  const [result, setResult] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const live = useRef({ typed, index });
  const restored = useRef("");

  useEffect(() => { live.current = { typed, index }; }, [typed, index]);

  useEffect(() => {
    fetch(`/api/arena/${sessionId}/typing`)
      .then((r) => r.json())
      .then((data) => setPassages(data.passages || []));
  }, [sessionId]);

  const saveDraft = useCallback(async (passageId: string, text: string) => {
    if (!passageId) return;
    await fetch(`/api/arena/${sessionId}/draft`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: `typing:${passageId}`, data: { typedText: text } }),
    }).catch(() => undefined);
  }, [sessionId]);

  useEffect(() => {
    let cancelled = false;
    restored.current = "";
    const passageId = passages[index]?.id;
    if (!passageId) return;
    fetch(`/api/arena/${sessionId}/draft?scope=${encodeURIComponent(`typing:${passageId}`)}`)
      .then((r) => r.json())
      .then((data) => { if (!cancelled && typeof data.data?.typedText === "string") setTyped(data.data.typedText); })
      .catch(() => undefined)
      .finally(() => { if (!cancelled) restored.current = passageId; });
    return () => { cancelled = true; };
  }, [sessionId, passages, index]);

  useEffect(() => {
    const passageId = passages[index]?.id;
    if (!passageId || restored.current !== passageId) return;
    const timer = setTimeout(() => saveDraft(passageId, typed), 600);
    return () => clearTimeout(timer);
  }, [sessionId, passages, index, typed, saveDraft]);

  useEffect(() => registerDraftFlush(async () => {
    const current = passages[live.current.index];
    if (current) await saveDraft(current.id, live.current.typed);
  }), [passages, saveDraft]);

  const passage = passages[index];

  function handleChange(value: string) {
    if (!start) setStart(Date.now());
    setTyped(value);
  }

  function countErrors(typedText: string, target: string) {
    const len = Math.max(typedText.length, target.length);
    let errors = 0;
    for (let i = 0; i < len; i++) {
      if (typedText[i] !== target[i]) errors++;
    }
    return errors;
  }

  async function submit() {
    if (!passage) return;
    const timeMs = start ? Date.now() - start : 0;
    const errors = countErrors(typed, passage.text);
    const res = await fetch(`/api/arena/${sessionId}/typing/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        passageId: passage.id,
        typedText: typed,
        errors,
        timeMs,
        passageCompleted: typed === passage.text,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setResult(`WPM ${data.wpm.toFixed(1)} · Accuracy ${data.accuracy.toFixed(1)}%`);
      setTyped("");
      setStart(null);
      if (index < passages.length - 1) setIndex(index + 1);
    } else {
      setResult(data.error || "Submit failed");
    }
  }

  if (!passage) return <div className="app-stage__panel">Loading passages...</div>;

  return (
    <div className="max-w-4xl">
      <p className="app-stage__eyebrow">DIGITAL ARENA / TYPING</p>
      <h1 className="app-stage__title">Keyboard Ninjas</h1>
      <Card className="app-stage__panel mt-8">
        <p className="app-stage__eyebrow">Passage {index + 1} of {passages.length}</p>
        <p className="mt-3 font-mono text-sm">{passage.text}</p>
      </Card>
      <textarea
        ref={inputRef}
        value={typed}
        onChange={(e) => handleChange(e.target.value)}
        className="h-40 w-full"
        placeholder="Start typing..."
      />
      <div className="app-stage__actions mt-4">
        <Button onClick={submit}>Submit Passage</Button>
        {result && <span className="app-stage__chip">{result}</span>}
      </div>
    </div>
  );
}