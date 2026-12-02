"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Card } from "./ui";
import { registerDraftFlush } from "./session-guard";
import { computeTypingMetrics } from "@/lib/typing";
import { firstTypingRounds, typingStates, type TypingCharState } from "@/lib/typing-rounds";
import { isTypingComplete } from "@/lib/typing-complete";
import { nextPassageScrollTop } from "@/lib/typing-viewport";
import { FinishArena } from "./finish-arena";

type Passage = { id: string; text: string; order: number };
type RoundResult = {
  round: number;
  passageId: string;
  wpm: number;
  accuracy: number;
  timeMs: number;
  errors: number;
};

function stateClass(state: TypingCharState) {
  if (state === "correct") return "text-emerald-300";
  if (state === "incorrect") return "text-rose-400 bg-rose-950/40";
  if (state === "current") return "text-white underline decoration-accent";
  return "text-slate-500";
}

export function TypingClient({ sessionId }: { sessionId: string }) {
  const [rounds, setRounds] = useState<Passage[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [start, setStart] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [result, setResult] = useState("");
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [finished, setFinished] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const userEditedRef = useRef(false);
  const live = useRef({ typed, index });
  const restored = useRef("");
  const passageRef = useRef<HTMLDivElement>(null);
  const currentCharRef = useRef<HTMLSpanElement>(null);

  useEffect(() => { live.current = { typed, index }; }, [typed, index]);

  useEffect(() => {
    const container = passageRef.current;
    const caret = currentCharRef.current;
    if (!container || !caret || !container.clientHeight) return;
    const containerRect = container.getBoundingClientRect();
    const caretRect = caret.getBoundingClientRect();
    container.scrollTop = nextPassageScrollTop(
      caretRect.top - containerRect.top,
      container.clientHeight,
      container.scrollTop,
    );
  }, [typed, index, rounds]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/arena/${sessionId}/typing`)
      .then((r) => r.json())
      .then((data) => { if (!cancelled) setRounds(firstTypingRounds(data.passages || [])); })
      .catch(() => { if (!cancelled) setRounds([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [sessionId]);

  useEffect(() => {
    if (start === null) return;
    const timer = setInterval(() => setElapsedMs(Date.now() - start), 250);
    return () => clearInterval(timer);
  }, [start]);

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
    userEditedRef.current = false;
    const passageId = rounds[index]?.id;
    const target = rounds[index]?.text ?? "";
    if (!passageId || rounds.length !== 3) return;
    fetch(`/api/arena/${sessionId}/draft?scope=${encodeURIComponent(`typing:${passageId}`)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || userEditedRef.current) return;
        if (typeof data.data?.typedText === "string" && data.data.typedText.length < target.length) {
          setTyped(data.data.typedText);
        }
      })
      .catch(() => undefined)
      .finally(() => { if (!cancelled) restored.current = passageId; });
    return () => { cancelled = true; };
  }, [sessionId, rounds, index]);

  useEffect(() => {
    const passageId = rounds[index]?.id;
    if (!passageId || rounds.length !== 3 || restored.current !== passageId) return;
    const timer = setTimeout(() => saveDraft(passageId, typed), 600);
    return () => clearTimeout(timer);
  }, [sessionId, rounds, index, typed, saveDraft]);

  useEffect(() => registerDraftFlush(async () => {
    const current = rounds[live.current.index];
    if (current && rounds.length === 3) await saveDraft(current.id, live.current.typed);
  }), [rounds, saveDraft]);

  useEffect(() => {
    if (!finished && rounds.length === 3) inputRef.current?.focus();
  }, [finished, rounds, index]);

  function handleChange(value: string) {
    userEditedRef.current = true;
    if (!start) {
      // eslint-disable-next-line react-hooks/purity
      setStart(Date.now());
      setElapsedMs(0);
    }
    setTyped(value);
    const target = rounds[index]?.text;
    if (target && isTypingComplete(value, target)) void submit(value);
  }

  function countErrors(typedText: string, target: string) {
    const len = Math.max(typedText.length, target.length);
    let errors = 0;
    for (let i = 0; i < len; i++) {
      if (typedText[i] !== target[i]) errors++;
    }
    return errors;
  }

  async function submit(typedText = typed) {
    if (!passage || submittingRef.current) return;
    submittingRef.current = true;
    const timeMs = elapsedMs;
    const errors = countErrors(typedText, passage.text);
    try {
      const res = await fetch(`/api/arena/${sessionId}/typing/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passageId: passage.id,
          typedText,
          errors,
          timeMs,
          passageCompleted: typedText === passage.text,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRoundResults((previous) => [...previous, {
          round: index + 1,
          passageId: passage.id,
          wpm: data.wpm,
          accuracy: data.accuracy,
          timeMs,
          errors,
        }]);
        setResult(`Round ${index + 1} · WPM ${data.wpm.toFixed(1)} · Accuracy ${data.accuracy.toFixed(1)}%`);
        setTyped("");
        setStart(null);
        setElapsedMs(0);
        if (index < rounds.length - 1) setIndex(index + 1);
        else setFinished(true);
      } else {
        setResult(data.error || "Submit failed");
      }
    } finally {
      submittingRef.current = false;
    }
  }

  if (loading) return <div className="app-stage__panel">Loading passages...</div>;
  if (rounds.length !== 3) {
    return (
      <div className="app-stage__panel" role="status">
        Typing rounds are unavailable: three passages are required to start this arena.
      </div>
    );
  }

  const passage = rounds[index];
  const states = typingStates(typed, passage.text);
  const errors = countErrors(typed, passage.text);
  const metrics = computeTypingMetrics({ typedText: typed, errors, timeMs: elapsedMs });

  return (
    <div className="max-w-4xl">
      <p className="app-stage__eyebrow">DIGITAL ARENA / TYPING</p>
      <h1 className="app-stage__title">Keyboard Ninjas</h1>
      <Card className="app-stage__panel mt-8 select-none overflow-hidden pointer-events-none">
        <p className="app-stage__eyebrow">Round {index + 1} of {rounds.length}</p>
        <div ref={passageRef} className="relative mt-6 max-h-[45vh] overflow-hidden">
          <p
            className="break-words whitespace-normal text-center font-mono text-2xl leading-relaxed md:text-4xl"
            aria-label="Passage to type"
          >
            {passage.text.split("").map((character, position) => (
              <span
                key={`${passage.id}-${position}`}
                ref={position === Math.min(typed.length, passage.text.length - 1) ? currentCharRef : undefined}
                className={stateClass(states[position])}
              >
                {character}
              </span>
            ))}
          </p>
        </div>
        <p className="app-stage__eyebrow mt-8 text-center" aria-live="polite">
          {(elapsedMs / 1000).toFixed(1)}s · WPM {metrics.wpm.toFixed(1)} · Accuracy {metrics.accuracy.toFixed(1)}%
        </p>
      </Card>
      {!finished ? (
        <>
          <input
            ref={inputRef}
            type="text"
            value={typed}
            onChange={(event) => handleChange(event.target.value)}
            onPaste={(event) => event.preventDefault()}
            className="sr-only"
            aria-label="Typing input"
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
          />
          {result && <p className="app-stage__chip mt-4" aria-live="polite">{result}</p>}
        </>
      ) : (
        <Card className="app-stage__panel mt-8">
          <p className="app-stage__eyebrow">FINAL SUMMARY</p>
          <ul className="mt-3 space-y-2">
            {roundResults.map((item) => (
              <li key={item.passageId}>
                Round {item.round} · WPM {item.wpm.toFixed(1)} · Accuracy {item.accuracy.toFixed(1)}%
              </li>
            ))}
          </ul>
        </Card>
      )}
      <FinishArena sessionId={sessionId} ready={finished} remaining={rounds.length - roundResults.length} autoFinish />
    </div>
  );
}
