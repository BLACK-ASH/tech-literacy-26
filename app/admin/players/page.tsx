import Link from "next/link";
import {
  ARCHIVED_PLAYERS,
  ARCHIVED_REGISTRATIONS,
  ARCHIVED_RESULTS,
  ARCHIVED_TEAMS,
} from "@/data";
import { Card } from "@/components/ui";

export default function AdminPlayersPage() {
  const players = [...ARCHIVED_PLAYERS].sort((a, b) => a.playerName.localeCompare(b.playerName));

  return (
    <main className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Players</h1>
        <p className="mt-1 text-sm text-text-secondary">
          {players.length} public player records. Contact details and roll numbers are withheld.
        </p>
      </div>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-text-primary">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-secondary">
                <th className="px-4 py-3">Player name</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Registrations</th>
                <th className="px-4 py-3">Teams</th>
                <th className="px-4 py-3">Results</th>
                <th className="px-4 py-3">Snapshot</th>
              </tr>
            </thead>
            <tbody>
              {players.map((player) => (
                <tr key={player.id} className="border-b border-white/5">
                  <td className="px-4 py-3">{player.playerName}</td>
                  <td className="px-4 py-3">{player.year ?? "—"}</td>
                  <td className="px-4 py-3">{player.walkIn ? "walk-in" : "registered"}</td>
                  <td className="px-4 py-3">
                    {ARCHIVED_REGISTRATIONS.filter((entry) => entry.playerId === player.id).length}
                  </td>
                  <td className="px-4 py-3">
                    {ARCHIVED_TEAMS.filter((team) => team.memberPlayerIds.includes(player.id)).length}
                  </td>
                  <td className="px-4 py-3">
                    {ARCHIVED_RESULTS.filter((result) => result.playerId === player.id).length}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/${player.id}`} className="text-accent underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
