"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, Button } from "./ui";
import { ArenaEntryButton } from "@/components/arena-entry-button";
import { arenaPathForEvent } from "@/lib/arena-routing";

type ArenaSession = {
  id: string;
  status: string;
  event: { name: string; slug: string };
  hasParticipant: boolean;
};

export function DashboardArenaList({ initialSessions }: { initialSessions: ArenaSession[] }) {
  const [sessions, setSessions] = useState(initialSessions);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    async function poll() {
      const res = await fetch("/api/dashboard/arena-sessions", { signal: controller.signal }).catch(() => null);
      if (!res?.ok || cancelled || controller.signal.aborted) return;
      const data = (await res.json()) as { sessions: ArenaSession[] };
      if (!cancelled && !controller.signal.aborted) setSessions(data.sessions ?? []);
    }
    void poll();
    const interval = setInterval(poll, 5000);
    return () => {
      cancelled = true;
      controller.abort();
      clearInterval(interval);
    };
  }, []);

  if (sessions.length === 0) {
    return <Card><p className="text-text-secondary">No active sessions for your events yet.</p></Card>;
  }

  return (
    <div className="grid gap-3">
      {sessions.map((session) => {
        const entryHref = session.hasParticipant ? `/arena/${session.id}` : "/join";
        const href = entryHref === "/join" ? entryHref : arenaPathForEvent(session.event.slug, session.id) ?? entryHref;
        return (
          <Card key={session.id} className="app-stage__panel">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">{session.event.name}</h3>
                <p className="text-sm text-text-secondary">Session status: {session.status}</p>
              </div>
              {entryHref === "/join" ? (
                <Link href={href}><Button>Join Arena</Button></Link>
              ) : (
                <ArenaEntryButton href={href}>Enter Arena</ArenaEntryButton>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
