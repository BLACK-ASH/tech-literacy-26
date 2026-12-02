"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui";
import { flushDrafts } from "./session-guard";

export function FinishArena({
  sessionId,
  ready,
  remaining = 0,
  autoFinish = false,
}: {
  sessionId: string;
  ready: boolean;
  remaining?: number;
  autoFinish?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const autoStartedRef = useRef(false);

  const finish = useCallback(async () => {
    setBusy(true);
    setStatus("");
    try {
      await flushDrafts();
      const res = await fetch(`/api/arena/${sessionId}/finish`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data.error || "Could not finish this arena.");
        return;
      }
      router.push("/dashboard");
    } catch {
      setStatus("Could not finish this arena. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }, [sessionId, router]);

  useEffect(() => {
    if (!autoFinish || !ready || autoStartedRef.current) return;
    autoStartedRef.current = true;
    void finish();
  }, [autoFinish, ready, finish]);

  return (
    <div className={`app-stage__actions mt-6 ${ready ? "rounded-xl border border-accent/40 bg-accent/10 p-4" : ""}`}>
      <Button type="button" onClick={finish} disabled={!ready || busy} className={ready ? "text-base" : ""}>
        {busy ? "Submitting..." : "Final Submit"}
      </Button>
      {!ready && (
        <span className="app-stage__chip">
          {remaining > 0 ? `${remaining} item${remaining === 1 ? "" : "s"} remaining` : "Complete all rounds first"}
        </span>
      )}
      {status && <span role="alert" className="text-sm text-rose-300">{status}</span>}
    </div>
  );
}
