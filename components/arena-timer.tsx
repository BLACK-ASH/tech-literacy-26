"use client";

import { useEffect, useState } from "react";
import { useSessionStatus } from "@/lib/use-session-status";

export function ArenaTimer({
  sessionId,
  initialRemainingSeconds,
  initialStatus = "live",
}: {
  sessionId: string;
  initialRemainingSeconds: number;
  initialStatus?: string;
}) {
  const session = useSessionStatus(sessionId, initialRemainingSeconds, initialStatus);
  const [remaining, setRemaining] = useState(initialRemainingSeconds);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRemaining(session.remainingSeconds);
  }, [session.remainingSeconds]);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const total = Math.max(0, Math.floor(remaining));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;

  return (
    <div className="mb-4 flex justify-end">
      <div className="text-right text-4xl font-bold tabular-nums text-text-primary">
        {session.status !== "live" ? `${session.status.toUpperCase()} · ` : ""}
        {minutes}:{String(seconds).padStart(2, "0")}
      </div>
    </div>
  );
}
