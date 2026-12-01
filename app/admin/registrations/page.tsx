import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import {
  addRegistrationAction,
  deleteRegistrationAction,
} from "../actions";

export const dynamic = "force-dynamic";

type SearchParams = { eventId?: string; q?: string };

export default async function AdminRegistrationsPage({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const params = (await searchParams) ?? {};
  const eventId = params.eventId?.trim() || "";
  const q = params.q?.trim().toLowerCase() || "";

  const [events, registrations, teams] = await Promise.all([
    prisma.event.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.eventRegistration.findMany({
      where: eventId ? { eventId } : undefined,
      include: {
        event: { select: { id: true, name: true } },
        player: {
          select: {
            id: true,
            fullName: true,
            playerName: true,
            rollNumber: true,
            year: true,
            user: { select: { email: true } },
          },
        },
      },
      orderBy: { registeredAt: "desc" },
      take: 500,
    }),
    prisma.team.findMany({
      where: eventId ? { eventId } : undefined,
      include: {
        event: { select: { id: true, name: true } },
        members: { include: { player: { select: { id: true, playerName: true, rollNumber: true } } } },
      },
      take: 500,
    }),
  ]);

  const teamByPlayerEvent = new Map<string, (typeof teams)[number]>();
  for (const team of teams) {
    for (const member of team.members) {
      teamByPlayerEvent.set(`${team.eventId}:${member.playerId}`, team);
    }
  }

  const filteredRegistrations = registrations.filter((registration) => {
    if (!q) return true;
    const team = teamByPlayerEvent.get(`${registration.eventId}:${registration.player.id}`);
    const haystack = [
      registration.player.playerName,
      registration.player.fullName,
      registration.player.rollNumber,
      registration.player.year ?? "",
      registration.player.user?.email ?? "",
      registration.event.name,
      team?.name ?? "",
      team?.phone ?? "",
      ...(team?.members.map((member) => `${member.player.playerName} ${member.player.rollNumber}`) ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Registrations</h1>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Add Registration / Walk-in</h2>
        <form action={addRegistrationAction} className="grid gap-3 md:grid-cols-4">
          <select name="eventId" className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary" required>
            <option value="">Select event</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>{event.name}</option>
            ))}
          </select>
          <Input name="rollNumber" placeholder="Roll number" required />
          <Input name="fullName" placeholder="Full name (walk-in)" />
          <Button type="submit">Add</Button>
        </form>
      </Card>

      <Card>
        <form method="get" className="grid gap-3 md:grid-cols-3">
          <select
            name="eventId"
            defaultValue={eventId}
            className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary"
          >
            <option value="">All events</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name}
              </option>
            ))}
          </select>
          <Input name="q" defaultValue={params.q ?? ""} placeholder="Search player, roll number, email, year or team" />
          <Button type="submit">Filter</Button>
        </form>
      </Card>

      <div className="space-y-2">
        {filteredRegistrations.length === 0 ? (
          <Card>
            <p className="text-text-secondary">No registrations found.</p>
          </Card>
        ) : (
          filteredRegistrations.map((registration) => {
            const team = teamByPlayerEvent.get(`${registration.eventId}:${registration.player.id}`);
            return (
              <Card key={registration.id}>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold">
                      {registration.player.playerName} ({registration.player.rollNumber})
                    </p>
                    <p className="text-sm text-text-secondary">
                      {registration.player.fullName}
                      {registration.player.year ? ` · Year ${registration.player.year}` : ""}
                      {registration.player.user?.email ? ` · ${registration.player.user.email}` : ""}
                    </p>
                    <p className="text-sm text-text-secondary">
                      {registration.event.name} · {registration.status} · {new Date(registration.registeredAt).toLocaleString()}
                    </p>
                    {team && (
                      <div className="mt-2 space-y-1 text-sm text-text-secondary">
                        <p>Team: {team.name}{team.phone ? ` · Phone: ${team.phone}` : ""}</p>
                        <p>Members: {team.members.map((member) => member.player.playerName).join(", ")}</p>
                      </div>
                    )}
                  </div>
                  <form action={deleteRegistrationAction}>
                    <input type="hidden" name="id" value={registration.id} />
                    <Button type="submit">Remove</Button>
                  </form>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </main>
  );
}
