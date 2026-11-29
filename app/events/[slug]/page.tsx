import { prisma } from "@/lib/db";
import { Card, Button } from "@/components/ui";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { getOrCreatePlayerProfile, type AuthUser } from "@/lib/player";
import { EventRegistration as EventRegistrationButton } from "@/components/event-registration";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug } }).catch(() => null);

  const session = await getSession().catch(() => null);
  let registered = false;
  if (session?.user && event) {
    try {
      const profile = await getOrCreatePlayerProfile(session.user as AuthUser);
      const reg = await prisma.eventRegistration.findUnique({
        where: { eventId_playerId: { eventId: event.id, playerId: profile.id } },
      });
      registered = reg?.status === "active";
    } catch {
      registered = false;
    }
  }

  if (!event) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-12">
        <Card>
          <p className="text-text-secondary">Event not found.</p>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-bold">{event.name}</h1>
      <p className="mt-2 text-text-secondary">{event.category}</p>
      <div className="mt-6 grid gap-4">
        <Card>
          <h2 className="font-semibold">Details</h2>
          <p className="mt-2 text-sm">{event.description}</p>
          <p className="mt-2 text-sm text-text-secondary">
            Duration: {event.durationMinutes} minutes
          </p>
          <p className="mt-2 text-sm text-text-secondary">
            Mode: {event.mode} · Participation: {event.participationType}
          </p>
          {event.venue && <p className="mt-1 text-sm text-text-secondary">Venue: {event.venue}</p>}
          {event.scheduleStart && (
            <p className="mt-1 text-sm text-text-secondary">
              Schedule: {new Date(event.scheduleStart).toLocaleString()} – {event.scheduleEnd ? new Date(event.scheduleEnd).toLocaleString() : "TBA"}
            </p>
          )}
          {event.prepDescription && (
            <div className="mt-4">
              <h3 className="font-semibold">Preparation</h3>
              <p className="mt-1 text-sm text-text-secondary">{event.prepDescription}</p>
            </div>
          )}
          {event.rules && (
            <div className="mt-4">
              <h3 className="font-semibold">Rules</h3>
              <p className="mt-1 whitespace-pre-wrap text-sm text-text-secondary">{event.rules}</p>
            </div>
          )}
          {event.instructions && (
            <div className="mt-4">
              <h3 className="font-semibold">Instructions</h3>
              <p className="mt-1 whitespace-pre-wrap text-sm text-text-secondary">{event.instructions}</p>
            </div>
          )}
        </Card>
        {event.participationType.toLowerCase().includes("team") && (
          <Card>
            <h2 className="font-semibold">Teams</h2>
            <p className="mt-2 text-sm text-text-secondary">
              {event.mode.toLowerCase().includes("offline")
                ? "Offline team event. Form or join a team of 2–4 members before registration closes."
                : "Form or join a team of 2–4 members before registration closes."}
            </p>
            <div className="mt-4">
              <Link href="/dashboard/teams"><Button>Manage team</Button></Link>
            </div>
          </Card>
        )}
        <Card>
          <h2 className="font-semibold">Registration</h2>
          <p className="mt-2 text-sm text-text-secondary">
            {event.registrationOpen ? "Registration is open." : "Registration Closed"}
          </p>
          <div className="mt-4">
            {session?.user ? (
              <EventRegistrationButton eventId={event.id} registered={registered} />
            ) : (
              <Link href="/login">
                <Button>Login to register</Button>
              </Link>
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}