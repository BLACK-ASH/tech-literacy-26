import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ARCHIVED_ANNOUNCEMENTS,
  ARCHIVED_PLAYERS,
  ARCHIVED_REGISTRATIONS,
  ARCHIVED_RESULTS,
  ARCHIVED_TEAMS,
  EVENT_BY_ID,
  PLAYER_BY_ID,
} from "@/data";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { PlayerSnapshotNav } from "@/components/player-snapshot-nav";
import { Card } from "@/components/ui";

const date = (value: string) => new Date(value).toLocaleDateString("en-GB");

export function PlayerDashboard({ playerId }: { playerId: string }) {
  const player = PLAYER_BY_ID[playerId];
  if (!player) notFound();

  const registrations = ARCHIVED_REGISTRATIONS.filter(
    (registration) => registration.playerId === playerId,
  ).sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));

  const teams = ARCHIVED_TEAMS.filter((team) => team.memberPlayerIds.includes(playerId));
  const pendingTeams = ARCHIVED_TEAMS.filter((team) =>
    team.pendingInvitePlayerIds.includes(playerId),
  );
  const results = ARCHIVED_RESULTS.filter((result) => result.playerId === playerId).sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
  const announcements = [...ARCHIVED_ANNOUNCEMENTS]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 5);

  return (
    <main className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="app-stage__eyebrow">PLAYER / DASHBOARD SNAPSHOT</p>
          <h1 className="app-stage__title">Player Dashboard</h1>
          <p className="mt-2 max-w-2xl text-sm text-text-secondary">
            Read-only historical snapshot. Authentication, profile editing, team management and arena
            entry are disabled.
          </p>
        </div>
        <span className="app-stage__chip">READ-ONLY</span>
      </div>

      <PlayerSnapshotNav
        players={ARCHIVED_PLAYERS.map(({ id, playerName }) => ({ id, playerName })).sort((a, b) =>
          a.playerName.localeCompare(b.playerName),
        )}
        currentId={playerId}
      />

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="app-stage__eyebrow">PROFILE</p>
            <h2 className="mt-1 text-2xl font-bold">{player.playerName}</h2>
            <p className="mt-1 text-sm text-text-secondary">
              {player.year ? `Year: ${player.year}` : "Year not recorded"} ·{" "}
              {player.walkIn ? "Walk-in participant" : "Registered participant"}
            </p>
            <p className="mt-2 text-xs text-text-secondary">
              Email address and roll number are withheld from the public archive.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              ["Events", registrations.filter((entry) => entry.status === "active").length],
              ["Teams", teams.length],
              ["Results", results.length],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <p className="text-2xl font-black text-accent-highlight">{value}</p>
                <p className="text-xs uppercase tracking-[0.16em] text-text-secondary">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Event Registrations</h2>
        {registrations.length === 0 ? (
          <Card><p className="text-text-secondary">No registrations recorded.</p></Card>
        ) : (
          <div className="grid gap-3">
            {registrations.map((registration) => {
              const event = EVENT_BY_ID[registration.eventId];
              if (!event) return null;
              const design = getEventDesign(event.slug);
              const team = teams.find((entry) => entry.eventId === event.id);
              return (
                <Card
                  key={registration.id}
                  className="app-stage__panel"
                  style={design ? eventAccentStyle(design) : undefined}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        <Link href={`/events/${event.slug}`} className="hover:text-accent-highlight">
                          {event.name}
                        </Link>
                      </h3>
                      <p className="text-sm text-text-secondary">
                        {event.category} · {registration.status}
                        {team ? ` · Team: ${team.name}` : ""}
                      </p>
                      <p className="text-xs text-text-secondary">
                        Registered {date(registration.registeredAt)}
                        {registration.cancelledAt ? ` · Cancelled ${date(registration.cancelledAt)}` : ""}
                      </p>
                    </div>
                    <span className="app-stage__chip">{event.participationType}</span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section id="teams">
        <h2 className="mb-3 text-xl font-semibold">Teams</h2>
        {teams.length === 0 ? (
          <Card><p className="text-text-secondary">No team memberships recorded.</p></Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {teams.map((team) => {
              const event = EVENT_BY_ID[team.eventId];
              const leader = PLAYER_BY_ID[team.leaderPlayerId];
              return (
                <Card key={team.id}>
                  <h3 className="font-semibold">{team.name}</h3>
                  <p className="text-sm text-text-secondary">
                    {event?.name ?? "Event"} · {team.status}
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
                    <span className="text-text-secondary">Pending invites: </span>
                    {team.pendingInvitePlayerIds
                      .map((id) => PLAYER_BY_ID[id]?.playerName ?? "Archived player")
                      .join(", ") || "None"}
                  </p>
                  {event && (
                    <Link
                      href={`/events/${event.slug}`}
                      className="mt-3 inline-block text-sm font-semibold text-accent-highlight"
                    >
                      Event page →
                    </Link>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Pending Invitations</h2>
        {pendingTeams.length === 0 ? (
          <Card><p className="text-text-secondary">No pending invitations.</p></Card>
        ) : (
          <div className="grid gap-3">
            {pendingTeams.map((team) => (
              <Card key={team.id}>
                <p className="font-semibold">{team.name}</p>
                <p className="text-sm text-text-secondary">
                  {EVENT_BY_ID[team.eventId]?.name ?? "Event"} · invitation pending
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Announcements</h2>
        {announcements.length === 0 ? (
          <Card><p className="text-text-secondary">No announcements.</p></Card>
        ) : (
          <div className="grid gap-3">
            {announcements.map((announcement) => (
              <Card key={announcement.id}>
                <h3 className="font-semibold">{announcement.title}</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-text-secondary">
                  {announcement.body}
                </p>
                <p className="mt-2 text-xs text-text-secondary">{date(announcement.publishedAt)}</p>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Published Results</h2>
          <Link href="/leaderboard" className="text-sm text-text-secondary hover:text-text-primary">
            Leaderboards →
          </Link>
        </div>
        {results.length === 0 ? (
          <Card><p className="text-text-secondary">No published results recorded.</p></Card>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-text-secondary">
                  <th className="px-3 py-2 font-medium">Event</th>
                  <th className="px-3 py-2 font-medium">Score</th>
                  <th className="px-3 py-2 font-medium">Rank</th>
                  <th className="px-3 py-2 font-medium">Published</th>
                  <th className="px-3 py-2 font-medium">Details</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result) => (
                  <tr key={result.id} className="border-b border-white/5">
                    <td className="px-3 py-2 font-medium">{result.eventName}</td>
                    <td className="px-3 py-2 font-mono">{result.totalScore}</td>
                    <td className="px-3 py-2 font-mono">#{result.rank}</td>
                    <td className="px-3 py-2 text-text-secondary">{date(result.publishedAt)}</td>
                    <td className="px-3 py-2">
                      <Link className="text-sm text-accent underline" href={`/results/${result.id}`}>
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/events" className="hero-cta">Browse Events</Link>
        <Link href="/results" className="hero-cta hero-cta--ghost">All Results</Link>
        <Link href="/admin" className="hero-cta hero-cta--ghost">Admin Snapshot</Link>
      </div>
    </main>
  );
}
