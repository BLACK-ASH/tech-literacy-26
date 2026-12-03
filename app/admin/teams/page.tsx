import Link from "next/link";
import { ARCHIVED_TEAMS, EVENT_BY_ID, PLAYER_BY_ID } from "@/data";
import { Card } from "@/components/ui";

export default function AdminTeamsPage() {
  const teams = [...ARCHIVED_TEAMS].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <main className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Teams</h1>
        <p className="mt-1 text-sm text-text-secondary">
          {teams.length} recorded teams. Phone numbers and leader contact details are excluded.
        </p>
      </div>

      <div className="space-y-4">
        {teams.map((team) => {
          const event = EVENT_BY_ID[team.eventId];
          const leader = PLAYER_BY_ID[team.leaderPlayerId];
          return (
            <Card key={team.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{team.name}</h2>
                  <p className="text-sm text-text-secondary">
                    {event?.name ?? "Event"} · {team.status} · created{" "}
                    {new Date(team.createdAt).toLocaleDateString("en-GB")}
                  </p>
                  <p className="mt-2 text-sm">
                    <span className="text-text-secondary">Leader: </span>
                    {leader?.playerName ?? "Archived player"}
                  </p>
                  <p className="mt-1 text-sm">
                    <span className="text-text-secondary">Members: </span>
                    {team.memberPlayerIds
                      .map((id) => PLAYER_BY_ID[id]?.playerName ?? "Archived player")
                      .join(", ") || "None"}
                  </p>
                  <p className="mt-1 text-sm">
                    <span className="text-text-secondary">Pending invitations: </span>
                    {team.pendingInvitePlayerIds
                      .map((id) => PLAYER_BY_ID[id]?.playerName ?? "Archived player")
                      .join(", ") || "None"}
                  </p>
                </div>
                {event && (
                  <Link
                    href={`/events/${event.slug}`}
                    className="text-sm font-semibold text-accent-highlight"
                  >
                    Event page →
                  </Link>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
