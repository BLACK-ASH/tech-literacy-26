"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui";

export const LOBBY_POLL_INTERVAL_MS = 5000;
const ANNOUNCEMENT_LIMIT = 20;

export type LobbyAnnouncement = { id: string; message: string; createdAt: string };

export type LobbyPayload = {
  session: {
    id: string;
    status: string;
    remainingSeconds: number;
    eventName: string;
    startedAt: string | null;
    pausedAt: string | null;
    endedAt: string | null;
    createdAt: string;
  };
  participant: {
    id: string;
    status: string;
    terminatedReason: string | null;
    lastSeenAt: string | null;
  } | null;
  announcements: LobbyAnnouncement[];
};

export type LobbyState = "waiting" | "paused" | "ended" | "live";

export function isTerminalParticipant(status: string | undefined): boolean {
  return status === "finished" || status === "terminated";
}

export function lobbyState(status: string, participantStatus?: string): LobbyState {
  if (isTerminalParticipant(participantStatus)) return "ended";
  if (status === "paused") return "paused";
  if (status === "ended") return "ended";
  if (status === "live") return "live";
  return "waiting";
}

export function lobbyStatusLabel(status: string, participantStatus?: string): string {
  switch (lobbyState(status, participantStatus)) {
    case "paused": return "Session paused";
    case "ended": return "Session ended";
    case "live": return "Session live";
    default: return "Waiting for start";
  }
}

export function mergeAnnouncements(
  current: LobbyAnnouncement[],
  incoming: LobbyAnnouncement[],
): LobbyAnnouncement[] {
  const byId = new Map<string, LobbyAnnouncement>();
  for (const announcement of [...current, ...incoming]) byId.set(announcement.id, announcement);
  return [...byId.values()]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || a.id.localeCompare(b.id))
    .slice(0, ANNOUNCEMENT_LIMIT);
}

export function isLiveTransition(previous: string | undefined, next: string | undefined): boolean {
  return next === "live" && previous !== "live";
}

export function ArenaLobby({
  sessionId,
  eventName,
  initialStatus,
  initialRemainingSeconds,
}: {
  sessionId: string;
  eventName: string;
  initialStatus: string;
  initialRemainingSeconds: number;
}) {
  const router = useRouter();
  const [data, setData] = useState<LobbyPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const initialRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pendingRef = useRef(false);
  const statusRef = useRef(initialStatus);
  const refreshedRef = useRef(false);

  const fetchData = useCallback(async () => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch(`/api/sessions/${sessionId}`, { signal: controller.signal });
      if (!res.ok) throw new Error(`Session request failed (${res.status})`);
      const payload = (await res.json()) as LobbyPayload;
      if (controller.signal.aborted) return;
      setData((prev) => prev
        ? { ...payload, announcements: mergeAnnouncements(prev.announcements, payload.announcements) }
        : payload);
      setError(null);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Unable to refresh session state");
    } finally {
      if (!controller.signal.aborted) {
        pendingRef.current = false;
        abortRef.current = null;
      }
    }
  }, [sessionId]);

  useEffect(() => {
    pendingRef.current = false;
    initialRef.current = setTimeout(fetchData, 0);
    intervalRef.current = setInterval(fetchData, LOBBY_POLL_INTERVAL_MS);
    return () => {
      if (initialRef.current) clearTimeout(initialRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (abortRef.current) abortRef.current.abort();
      pendingRef.current = false;
    };
  }, [fetchData]);

  const participant = data?.participant;
  const terminal = isTerminalParticipant(participant?.status);
  const status = data?.session.status ?? initialStatus;
  const remainingSeconds = data?.session.remainingSeconds ?? initialRemainingSeconds;
  const announcements = data?.announcements ?? [];
  const state = lobbyState(status, participant?.status);

  useEffect(() => {
    if (!terminal) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (abortRef.current) abortRef.current.abort();
  }, [terminal]);

  useEffect(() => {
    const transitioned = isLiveTransition(statusRef.current, status);
    statusRef.current = status;
    if (transitioned && !refreshedRef.current) {
      refreshedRef.current = true;
      router.refresh();
    }
  }, [status, router]);

  return (
    <Card className="mx-auto max-w-2xl">
      <p className="app-stage__eyebrow">DIGITAL ARENA / LOBBY</p>
      <h1 className="app-stage__title">{data?.session.eventName ?? eventName}</h1>
      <p className="mt-4 text-text-secondary" role="status">{lobbyStatusLabel(status, participant?.status)}</p>

      {state === "waiting" && (
        <p className="mt-1 text-text-secondary">Waiting for the admin to start the session. This page updates automatically.</p>
      )}
      {state === "paused" && (
        <p className="mt-1 text-text-secondary">The session is paused. Your work is saved; waiting for the admin to resume.</p>
      )}
      {state === "ended" && (
        <>
          <p className="mt-1 text-text-secondary">Your participation in this session has ended.</p>
          {participant?.terminatedReason && (
            <p className="mt-1 text-sm text-text-secondary">Reason: {participant.terminatedReason}</p>
          )}
        </>
      )}
      {state === "live" && (
        <p className="mt-1 text-text-secondary">The session is live. Opening the arena…</p>
      )}
      {(state === "waiting" || state === "paused") && (
        <p className="mt-1 text-text-secondary">Remaining: {remainingSeconds}s</p>
      )}

      <section className="mt-6" aria-label="Session announcements">
        <h2 className="text-base font-semibold text-text-primary">Session announcements</h2>
        {announcements.length === 0 ? (
          <p className="mt-2 text-sm text-text-secondary">No announcements yet.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {announcements.map((announcement) => (
              <li key={announcement.id} className="text-sm text-text-primary">
                <span>{announcement.message}</span>
                <time className="ml-2 text-text-secondary" dateTime={announcement.createdAt}>
                  {new Date(announcement.createdAt).toLocaleTimeString()}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
      {error && <p className="mt-4 text-sm text-text-secondary">Connection issue: {error}</p>}
    </Card>
  );
}
