import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import {
  deleteTeamAction,
  removeTeamMemberAction,
} from "../actions";

export const dynamic = "force-dynamic";

type SearchParams = { eventId?: string; q?: string };

export default async function AdminTeamsPage({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const params = (await searchParams) ?? {};
  const eventId = params.eventId?.trim() || "";
  const q = params.q?.trim().toLowerCase() || "";

  const [events, teams] = await Promise.all([
    prisma.event.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.team.findMany({
      include: {
        event: { select: { id: true, name: true } },
        members: { include: { player: { select: { id: true, playerName: true, rollNumber: true } } } },
        invitations: { select: { id: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ]);

  const filteredTeams = teams.filter((team) => {
    if (eventId && team.eventId !== eventId) return false;
    if (!q) return true;
    const haystack = [
      team.name,
      team.event.name,
      team.phone ?? "",
      ...team.members.map((member) => `${member.player.playerName} ${member.player.rollNumber}`),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Teams</h1>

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
          <Input name="q" defaultValue={params.q ?? ""} placeholder="Search team, member, phone or event" />
                      <Button type="submit">Remove</Button>
        </form>
      </Card>

      <div className="space-y-4">
        {filteredTeams.length === 0 ? (
          <Card>
            <p className="text-text-secondary">No teams found.</p>
          </Card>
        ) : (
          filteredTeams.map((team) => (
            <Card key={team.id}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-semibold">{team.name}</h2>
                  <p className="text-sm text-text-secondary">
                    {team.event.name} · {team.status}
                    {team.phone ? ` · Phone: ${team.phone}` : ""}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {team.members.length} member(s) · {team.invitations.filter((invitation) => invitation.status === "pending").length} pending invitation(s)
                  </p>
                </div>
                <form action={deleteTeamAction}>
                  <input type="hidden" name="id" value={team.id} />
                      <Button type="submit">Remove</Button>
                </form>
              </div>
              <ul className="mt-3 space-y-1 text-sm">
                {team.members.map((member) => (
                  <li key={member.id} className="flex items-center justify-between">
                    <span>
                      {member.player.playerName} ({member.player.rollNumber})
                    </span>
                    <form action={removeTeamMemberAction}>
                      <input type="hidden" name="teamId" value={team.id} />
                      <input type="hidden" name="playerId" value={member.playerId} />
                      <Button type="submit">Remove</Button>
                    </form>
                  </li>
                ))}
              </ul>
            </Card>
          ))
        )}
      </div>
    </main>
  );
}
