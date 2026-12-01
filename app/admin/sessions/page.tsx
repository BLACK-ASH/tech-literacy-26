import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import { computeRemaining } from "@/lib/sessions";
import { isArenaEventSlug } from "@/lib/arena-routing";
import {
  createSessionAction,
  startSessionAction,
  pauseSessionAction,
  resumeSessionAction,
  stopSessionAction,
  extendSessionAction,
  announceSessionAction,
  deleteSessionAction,
} from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminSessionsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const [events, sessions] = await Promise.all([
    prisma.event.findMany({ orderBy: { name: "asc" } }),
    prisma.session.findMany({
      include: {
        event: { select: { name: true } },
        _count: { select: { participants: true, submissions: true, announcements: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  const arenaEvents = events.filter((event) => isArenaEventSlug(event.slug));

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Digital Sessions</h1>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Create Session</h2>
        <form action={createSessionAction} className="grid gap-3 md:grid-cols-3">
          <select name="eventId" className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary" required>
            <option value="">Select event</option>
            {arenaEvents.map((event) => (
              <option key={event.id} value={event.id}>{event.name}</option>
            ))}
          </select>
          <Input name="durationMinutes" placeholder="Duration minutes" type="number" defaultValue="60" />
          <Button type="submit">Create Session</Button>
        </form>
      </Card>

      <div className="space-y-4">
        {sessions.map((session) => (
          <Card key={session.id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">{session.event.name}</h2>
                <p className="mt-1 text-sm text-accent">
                  <Link href={`/admin/sessions/${session.id}`} className="underline-offset-4 hover:underline">
                    Open control room
                  </Link>
                </p>
                <p className="text-sm text-text-secondary">
                  Pass: <span className="font-mono">{session.passCode}</span> · Status: {session.status} · Remaining: {computeRemaining(session)}s · Participants: {session._count.participants}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {session.status === "created" || session.status === "waiting" ? (
                  <form action={startSessionAction}><input type="hidden" name="id" value={session.id} /><Button type="submit">Start</Button></form>
                ) : null}
                {session.status === "live" ? (
                  <form action={pauseSessionAction}><input type="hidden" name="id" value={session.id} /><Button type="submit">Pause</Button></form>
                ) : null}
                {session.status === "paused" ? (
                  <form action={resumeSessionAction}><input type="hidden" name="id" value={session.id} /><Button type="submit">Resume</Button></form>
                ) : null}
                {session.status !== "ended" ? (
                  <form action={stopSessionAction} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={session.id} />
                    <label className="flex items-center gap-1 text-xs">
                      <input type="checkbox" name="confirm" required /> confirm
                    </label>
                    <Button type="submit">Stop</Button>
                  </form>
                ) : null}
                {session.status !== "ended" ? (
                  <form action={extendSessionAction} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={session.id} />
                    <Input name="seconds" placeholder="seconds" type="number" className="w-24" />
                    <Button type="submit">Extend</Button>
                  </form>
                ) : null}
                {session.status !== "live" && session.status !== "paused" ? (
                  <form action={deleteSessionAction}><input type="hidden" name="id" value={session.id} /><Button type="submit">Delete</Button></form>
                ) : null}
              </div>
            </div>

            <form action={announceSessionAction} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={session.id} />
              <Input name="message" placeholder="Announcement message" />
              <Button type="submit">Announce</Button>
            </form>
          </Card>
        ))}
      </div>
    </main>
  );
}