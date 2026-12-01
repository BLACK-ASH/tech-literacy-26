"use client";

import { useEffect, useRef, useState } from "react";

export const SESSION_POLL_INTERVAL_MS = 5000;

export type SessionStatus = {
  status: string;
  remainingSeconds: number;
  participantStatus: string | null;
};

export function useSessionStatus(
  sessionId: string,
  initialRemainingSeconds: number,
  initialStatus: string = "live",
): SessionStatus {
  const [state, setState] = useState<SessionStatus>({
    status: initialStatus,
    remainingSeconds: initialRemainingSeconds,
    participantStatus: null,
  });
  const pendingRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    let controller: AbortController | null = null;

    const poll = async () => {
      if (pendingRef.current) return;
      pendingRef.current = true;
      controller = new AbortController();
      try {
        const res = await fetch(`/api/sessions/${sessionId}`, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (mounted && !controller.signal.aborted) {
          setState({
            status: data.session?.status ?? "live",
            remainingSeconds: data.session?.remainingSeconds ?? initialRemainingSeconds,
            participantStatus: data.participant?.status ?? null,
          });
        }
      } catch {
        // Polling failures keep the last known status.
      } finally {
        pendingRef.current = false;
      }
    };

    void poll();
    const interval = setInterval(poll, SESSION_POLL_INTERVAL_MS);
    return () => {
      mounted = false;
      clearInterval(interval);
      controller?.abort();
      pendingRef.current = false;
    };
  }, [sessionId, initialRemainingSeconds]);

  return state;
}
