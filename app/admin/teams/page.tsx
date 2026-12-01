import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button } from "@/components/ui";
import {
  deleteTeamAction,
  removeTeamMemberAction,
} from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminTeamsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const teams = await prisma.team.findMany({
    include: {
      event: { select: { id: true, name: true } },
      members: { include: { player: { select: { id: true, playerName: true, rollNumber: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Teams</h1>
      <div className="space-y-4">
        {teams.length === 0 ? (
          <Card>
            <p className="text-text-secondary">No teams yet.</p>
          </Card>
        ) : (
          teams.map((team) => (
          <Card key={team.id}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold">{team.name}</h2>
                <p className="text-sm text-text-secondary">{team.event.name} · {team.status}</p>
              </div>
              <form action={deleteTeamAction}>
                <input type="hidden" name="id" value={team.id} />
                <Button type="submit">Delete Team</Button>
              </form>
            </div>
            <ul className="mt-3 space-y-1 text-sm">
              {team.members.map((member) => (
                <li key={member.id} className="flex items-center justify-between">
                  <span>{member.player.playerName} ({member.player.rollNumber})</span>
                  <form action={removeTeamMemberAction}>
                    <input type="hidden" name="teamId" value={team.id} />
                    <input type="hidden" name="playerId" value={member.playerId} />
                    <Button type="submit">Remove</Button>
                  </form>
                </li>
              ))}
            </ul>
          </Card>
        )))}
      </div>
    </main>
  );
}