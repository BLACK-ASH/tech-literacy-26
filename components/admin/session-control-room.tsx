"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Card, Input } from "@/components/ui";
import {
  announceSessionAction,
  extendSessionAction,
  pauseSessionAction,
  resumeSessionAction,
  startSessionAction,
  stopSessionAction,
} from "@/app/admin/actions";

export const pollingIntervalMs = 5000;

export function statusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function formatRemaining(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function liveScoreSummary(rows: Array<{ score: number }>) {
  let total = 0;
  let highest = 0;
  for (const row of rows) {
    total += row.score;
    highest = Math.max(highest, row.score);
  }
  return { total, highest };
}

/** v1 typing has no stored numeric score, so the monitor hides it for keyboard-ninjas. */
export function hideTypingScore(eventSlug: string): boolean {
  return eventSlug === "keyboard-ninjas";
}

type MonitorPayload = {
  session: {
    id: string;
    eventId: string;
    eventSlug: string;
    eventName: string;
    status: string;
    passCode: string;
    remainingSeconds: number;
    startedAt: Date | null;
    pausedAt: Date | null;
    endedAt: Date | null;
  };
  participants: {
    waiting: Array<{
      id: string;
      playerId: string;
      playerName: string | null;
      rollNumber: string | null;
      status: string;
      joinedAt: Date;
      lastSeenAt: Date | null;
      warningsCount: number;
      terminatedReason: string | null;
      score: number;
      progress: { completed: number; total: number };
    }>;
    active: Array<{
      id: string;
      playerId: string;
      playerName: string | null;
      rollNumber: string | null;
      status: string;
      joinedAt: Date;
      lastSeenAt: Date | null;
      warningsCount: number;
      terminatedReason: string | null;
      score: number;
      progress: { completed: number; total: number };
    }>;
    finished: Array<{
      id: string;
      playerId: string;
      playerName: string | null;
      rollNumber: string | null;
      status: string;
      joinedAt: Date;
      lastSeenAt: Date | null;
      warningsCount: number;
      terminatedReason: string | null;
      score: number;
      progress: { completed: number; total: number };
    }>;
    terminated: Array<{
      id: string;
      playerId: string;
      playerName: string | null;
      rollNumber: string | null;
      status: string;
      joinedAt: Date;
      lastSeenAt: Date | null;
      warningsCount: number;
      terminatedReason: string | null;
      score: number;
      progress: { completed: number; total: number };
    }>;
  };
  totals: { registered: number; joined: number; submissions: number; warned: number };
  announcements: Array<{ id: string; message: string; createdAt: Date }>;
  activity: Array<{
    id: string;
    kind: string;
    participantId: string | null;
    playerName: string | null;
    createdAt: Date;
  }>;
  generatedAt: Date;
};

type ParticipantRow = MonitorPayload["participants"]["waiting"][number];

function tableHeaders() {
  return [
    { key: "playerName", label: "Player" },
    { key: "rollNumber", label: "Roll" },
    { key: "score", label: "Score" },
    { key: "progress", label: "Progress" },
    { key: "lastSeenAt", label: "Last seen" },
    { key: "warningsCount", label: "Warnings" },
  ];
}

function SessionTable({
  title,
  rows,
  emptyMessage,
  suppressScore,
}: {
  title: string;
  rows: ParticipantRow[];
  emptyMessage: string;
  suppressScore: boolean;
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-base font-semibold text-text-primary">{title}</h3>
      <div className="overflow-x-auto border border-white/10 rounded-lg bg-background-secondary">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-background-secondary text-text-secondary">
              {tableHeaders().map((h) => (
                <th key={h.key} className="px-3 py-2 text-left font-medium">
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-text-secondary">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-b border-white/5">
                  <td className="px-3 py-2 text-text-primary">{row.playerName ?? "—"}</td>
                  <td className="px-3 py-2 font-mono text-text-secondary">{row.rollNumber ?? "—"}</td>
                  <td className="px-3 py-2 font-mono text-text-primary">{suppressScore ? "—" : row.score}</td>
                  <td className="px-3 py-2 font-mono text-text-secondary">
                    {row.progress.completed}/{row.progress.total}
                  </td>
                  <td className="px-3 py-2 text-text-secondary">
                    {row.lastSeenAt ? new Date(row.lastSeenAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}
                  </td>
                  <td className="px-3 py-2 text-text-secondary">{row.warningsCount}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function SessionControlRoom({ sessionId }: { sessionId: string }) {
  const [data, setData] = useState<MonitorPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stopConfirm, setStopConfirm] = useState<{
    id: string;
    eventName: string;
    activeCount: number;
    waitingCount: number;
  } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [addResult, setAddResult] = useState<string | null>(null);
  const [addError, setAddError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const initialRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pendingRef = useRef(false);

  const fetchData = useCallback(async () => {
    // Skip a tick while a request is pending.
    if (pendingRef.current) return;
    pendingRef.current = true;
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch(`/api/admin/sessions/${sessionId}`, { signal: controller.signal });
      if (!res.ok) throw new Error(`Monitor request failed (${res.status})`);
      const payload = (await res.json()) as MonitorPayload;
      if (controller.signal.aborted) return;
      setData(payload);
      setError(null);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      if (!controller.signal.aborted) {
        pendingRef.current = false;
        abortRef.current = null;
      }
    }
  }, [sessionId]);

  useEffect(() => {
    // Defer the first poll so the effect body never sets state synchronously.
    initialRef.current = setTimeout(fetchData, 0);
    intervalRef.current = setInterval(fetchData, pollingIntervalMs);
    return () => {
      if (initialRef.current) clearTimeout(initialRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (abortRef.current) abortRef.current.abort();
      pendingRef.current = false;
    };
  }, [fetchData]);

  const loading = data === null && error === null;
  const session = data?.session;
  const participants = data?.participants;
  const announcements = data?.announcements ?? [];
  const activity = data?.activity ?? [];
  const totals = data?.totals;
  const activeScores = liveScoreSummary(participants?.active ?? []);
  const suppressTypingScore = hideTypingScore(session?.eventSlug ?? "");

  const canStart = session?.status === "created" || session?.status === "waiting";
  const canPause = session?.status === "live";
  const canResume = session?.status === "paused";
  const canExtend = session?.status !== "ended";
  const canStop = session?.status !== "ended" && session?.status !== "created";

  function handleCopyPassCode() {
    if (!session?.passCode) return;
    void navigator.clipboard.writeText(session.passCode).then(() => {
      setCopied(session.passCode);
      setTimeout(() => setCopied(null), 1500);
    });
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Control Room</h1>
          <p className="text-sm text-text-secondary">
            {session?.eventName} · {session?.eventSlug}
          </p>
        </div>
        {session && (
          <div className="flex flex-wrap gap-2">
            {canStart && (
              <form action={startSessionAction}>
                <input type="hidden" name="id" value={session.id} />
                <Button type="submit">Start</Button>
              </form>
            )}
            {canPause && (
              <form action={pauseSessionAction}>
                <input type="hidden" name="id" value={session.id} />
                <Button type="submit">Pause</Button>
              </form>
            )}
            {canResume && (
              <form action={resumeSessionAction}>
                <input type="hidden" name="id" value={session.id} />
                <Button type="submit">Resume</Button>
              </form>
            )}
            {canExtend && (
              <form action={extendSessionAction} className="flex items-center gap-2">
                <input type="hidden" name="id" value={session.id} />
                <Input name="seconds" placeholder="seconds" type="number" className="w-24" />
                <Button type="submit">Extend</Button>
              </form>
            )}
            {canStop && (
              <Button type="button" onClick={() => setStopConfirm({
                id: session.id,
                eventName: session.eventName,
                activeCount: participants?.active.length ?? 0,
                waitingCount: participants?.waiting.length ?? 0,
              })}>
                Stop
              </Button>
            )}
          </div>
        )}
      </div>

      {stopConfirm && session?.status !== "ended" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="app-stage__dialog rounded-lg border border-white/20 bg-background-secondary p-6 w-full max-w-md">
            <p className="app-stage__eyebrow text-text-secondary uppercase text-xs tracking-wider mb-1">
              Confirm session stop
            </p>
            <h2 className="text-lg font-bold">End session &quot;{stopConfirm.eventName}&quot;?</h2>
            <p className="mt-3 text-sm text-text-secondary">
              Ending this session stops the timer for <strong>{stopConfirm.activeCount}</strong> live
              participants, computes final results, and leaves <strong>{stopConfirm.waitingCount}</strong>{" "}
              waiting players unadmitted.
            </p>
            <div className="app-stage__actions mt-6 flex justify-end gap-2">
              <Button type="button" onClick={() => setStopConfirm(null)}>
                Cancel
              </Button>
              <form action={async (formData) => {
                await stopSessionAction(formData);
                setStopConfirm(null);
              }}>
                <input type="hidden" name="id" value={stopConfirm.id} />
                <input type="hidden" name="confirm" value="on" />
                <Button type="submit">Yes, end session</Button>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-12">
        {/* Session status panel */}
        <div className="md:col-span-4 space-y-4">
          <Card>
            <h2 className="mb-3 text-lg font-semibold">Session</h2>
            <p className="mb-2 text-sm text-text-secondary">
              Status: <span className="font-semibold text-text-primary">{statusLabel(session?.status ?? "—")}</span>
            </p>
            <p className="mb-2 text-sm text-text-secondary">
              Remaining: <span className="font-mono font-semibold">{session ? formatRemaining(session.remainingSeconds) : "—"}</span>
            </p>
            <p className="mb-2 text-sm text-text-secondary">
              Pass code:
              <button
                type="button"
                onClick={handleCopyPassCode}
                className="ml-2 font-mono text-accent underline-offset-4 hover:opacity-80"
              >
                {session?.passCode}{copied === session?.passCode ? " (copied)" : ""}
              </button>
            </p>
            {session?.startedAt && (
              <p className="text-xs text-text-secondary">Started: {new Date(session.startedAt).toLocaleString()}</p>
            )}
            {session?.pausedAt && (
              <p className="text-xs text-text-secondary">Paused: {new Date(session.pausedAt).toLocaleString()}</p>
            )}
            {session?.endedAt && (
              <p className="text-xs text-text-secondary">Ended: {new Date(session.endedAt).toLocaleString()}</p>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-semibold">Totals</h2>
            {totals && (
              <div className="space-y-2 text-sm">
                <p>Registered: <span className="font-mono">{totals.registered}</span></p>
                <p>Joined: <span className="font-mono">{totals.joined}</span></p>
                <p>Submissions: <span className="font-mono">{totals.submissions}</span></p>
                <p>Warned: <span className="font-mono">{totals.warned}</span></p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-semibold">Add participant</h2>
            {session && session.status !== "ended" ? (
              <form
                className="space-y-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const fields = new FormData(form);
                  setAdding(true);
                  setAddResult(null);
                  setAddError(null);
                  try {
                    const res = await fetch(`/api/admin/sessions/${sessionId}/participants`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        rollNumber: String(fields.get("rollNumber") ?? ""),
                        fullName: String(fields.get("fullName") ?? "") || undefined,
                        year: String(fields.get("year") ?? "") || undefined,
                      }),
                    });
                    const payload = await res.json();
                    if (!res.ok) throw new Error(payload.error ?? `Add failed (${res.status})`);
                    setAddResult(payload.duplicate ? "Player was already in this session." : `Added ${statusLabel(payload.participant.status)}.`);
                    form.reset();
                    await fetchData();
                  } catch (err) {
                    setAddError(err instanceof Error ? err.message : "Unknown error");
                  } finally {
                    setAdding(false);
                  }
                }}
              >
                <Input name="rollNumber" placeholder="Roll number" required />
                <Input name="fullName" placeholder="Full name (walk-in only)" />
                <Input name="year" placeholder="Year (walk-in only)" />
                <Button type="submit" disabled={adding} className="w-full">
                  Add participant
                </Button>
              </form>
            ) : (
              <p className="text-sm text-text-secondary">Admission is closed for this session.</p>
            )}
            {addResult && (
              <p className="mt-2 text-sm text-accent" role="status">{addResult}</p>
            )}
            {addError && (
              <p className="mt-2 text-sm text-red-400" role="alert">Error: {addError}</p>
            )}
          </Card>
        </div>

        {/* Participant tables */}
        <div className="md:col-span-6 space-y-4">
          <SessionTable
            title="Waiting room"
            rows={participants?.waiting ?? []}
            emptyMessage="No players waiting."
            suppressScore={hideTypingScore(session?.eventSlug ?? "")}
          />
          <SessionTable
            title="Live participants"
            rows={participants?.active ?? []}
            emptyMessage="No live participants."
            suppressScore={hideTypingScore(session?.eventSlug ?? "")}
          />
        </div>

        {/* Activity / announcements panel */}
        <div className="md:col-span-2 space-y-4">
          <Card className="space-y-2">
            <h2 className="mb-3 text-lg font-semibold">
              Live scores{session?.status === "live" || session?.status === "paused" ? " (provisional)" : ""}
            </h2>
            <p className="text-sm text-text-secondary">
              Active total: <span className="font-mono text-text-primary">{suppressTypingScore ? "—" : activeScores.total}</span>
            </p>
            <p className="text-sm text-text-secondary">
              Highest active: <span className="font-mono text-text-primary">{suppressTypingScore ? "—" : activeScores.highest}</span>
            </p>
          </Card>

          <Card className="space-y-3">
            <h2 className="mb-3 text-lg font-semibold">Activity</h2>
            {activity.length === 0 ? (
              <p className="text-xs text-text-secondary">No recent activity.</p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {activity.map((ev) => (
                  <div key={ev.id} className="text-xs text-text-secondary border-b border-white/5 pb-1 last:border-0">
                    <span className="font-mono">{statusLabel(ev.kind)}</span>{" "}
                    {ev.playerName ? `· ${ev.playerName}` : ""} ·{" "}
                    {new Date(ev.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="space-y-3">
            <h2 className="mb-3 text-lg font-semibold">Announcements</h2>
            {session && (
              <form action={announceSessionAction} className="space-y-2">
                <input type="hidden" name="id" value={session.id} />
                <Input name="message" placeholder="Announcement message" required />
                <Button type="submit" className="w-full">
                  Announce
                </Button>
              </form>
            )}
            <div className="space-y-2 max-h-[240px] overflow-y-auto">
              {announcements.length === 0 ? (
                <p className="text-xs text-text-secondary">No announcements yet.</p>
              ) : (
                announcements.map((a) => (
                  <div key={a.id} className="text-xs text-text-secondary border-b border-white/5 pb-1 last:border-0">
                    {new Date(a.createdAt).toLocaleString()} · {a.message}
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {loading && <p className="text-sm text-text-secondary">Loading session data…</p>}
      {error && <p className="text-sm text-text-secondary">Error: {error}</p>}
    </main>
  );
}
