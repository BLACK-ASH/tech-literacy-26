"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button, Input } from "./ui";

type Notice = { title: string; body: string; terminated?: boolean };

type Flushable = Window & { __arenaFlush?: (() => Promise<void>)[] };

export function registerDraftFlush(flush: () => Promise<void>) {
  const win = window as Flushable;
  const list = win.__arenaFlush || [];
  win.__arenaFlush = list;
  list.push(flush);
  return () => {
    win.__arenaFlush = list.filter((fn) => fn !== flush);
  };
}

async function flushDrafts() {
  const flushes = (window as Flushable).__arenaFlush || [];
  await Promise.all(flushes.map((fn) => fn().catch(() => undefined)));
}

export function SessionGuard({ sessionId, children }: { sessionId: string; children: React.ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const [exitOpen, setExitOpen] = useState(false);
  const [exitText, setExitText] = useState("");
  const awaySince = useRef<number | null>(null);
  const graceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busy = useRef(false);

  const report = useCallback(async (type: string) => {
    if (busy.current) return;
    busy.current = true;
    await flushDrafts();
    try {
      const res = await fetch(`/api/arena/${sessionId}/incident`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      const data = await res.json();
      if (data.terminated) {
        setNotice({ title: "Participation ended", body: "Too many interruptions. Your work has been saved.", terminated: true });
      } else {
        setNotice({
          title: data.level === "final-warning" ? "Final warning" : "Warning",
          body: `Incident recorded (${data.warningsCount}/3). Acknowledge to continue.`,
        });
      }
    } finally {
      busy.current = false;
    }
  }, [sessionId]);

  useEffect(() => {
    const heartbeat = setInterval(() => {
      fetch(`/api/sessions/${sessionId}/heartbeat`, { method: "POST" })
        .then((r) => r.json())
        .then((data) => {
          if (data.reconnectTimeout) setNotice({
            title: "Reconnect window expired",
            body: "Your work was saved and participation ended.",
            terminated: true,
          });
        })
        .catch(() => undefined);
    }, 15000);

    function leave() {
      if (awaySince.current !== null) return;
      awaySince.current = Date.now();
      graceTimer.current = setTimeout(() => report("grace-expired"), 15000);
    }
    function comeBack() {
      if (awaySince.current === null) return;
      const elapsed = Date.now() - awaySince.current;
      awaySince.current = null;
      if (graceTimer.current) clearTimeout(graceTimer.current);
      if (elapsed < 15000 && document.visibilityState === "visible") report("visibility");
    }
    const onVisibility = () => (document.hidden ? leave() : comeBack());
    const onFullscreen = () => (document.fullscreenElement ? comeBack() : leave());

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", leave);
    window.addEventListener("focus", comeBack);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      clearInterval(heartbeat);
      if (graceTimer.current) clearTimeout(graceTimer.current);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", comeBack);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, [sessionId, report]);

  async function confirmExit() {
    if (exitText !== "EXIT") return;
    await flushDrafts();
    const res = await fetch(`/api/arena/${sessionId}/exit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmation: "EXIT" }),
    });
    if (res.ok) {
      setExitOpen(false);
      setNotice({ title: "Participation ended", body: "Your work has been saved and submitted.", terminated: true });
    }
  }

  return (
    <div>
      {children}
      <button
        type="button"
        onClick={() => setExitOpen(true)}
        className="fixed bottom-4 right-4 rounded-md border border-white/20 bg-background-secondary px-3 py-2 text-sm text-text-secondary hover:text-text-primary"
      >
        Leave Arena
      </button>
      {notice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-lg border border-white/10 bg-background-secondary p-6">
            <h2 className="text-xl font-bold">{notice.title}</h2>
            <p className="mt-2 text-sm text-text-secondary">{notice.body}</p>
            <div className="mt-4">
              {notice.terminated ? (
                <Link href="/dashboard"><Button>Return to dashboard</Button></Link>
              ) : (
                <Button onClick={() => setNotice(null)}>I understand</Button>
              )}
            </div>
          </div>
        </div>
      )}
      {exitOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-lg border border-white/10 bg-background-secondary p-6">
            <h2 className="text-xl font-bold">Leave Arena?</h2>
            <p className="mt-2 text-sm text-text-secondary">
              Your current work will be saved and submitted. Type <strong>EXIT</strong> to confirm.
            </p>
            <Input className="mt-4" value={exitText} onChange={(e) => setExitText(e.target.value)} placeholder="EXIT" aria-label="Type EXIT to confirm" />
            <div className="mt-4 flex gap-2">
              <Button onClick={() => { setExitOpen(false); setExitText(""); }}>Cancel</Button>
              <Button onClick={confirmExit} disabled={exitText !== "EXIT"}>Confirm</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
