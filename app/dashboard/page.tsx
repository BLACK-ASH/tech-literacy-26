import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { isArenaEventSlug } from "@/lib/arena-routing";
import { ProfileForm } from "@/components/profile-form";
import { InvitationActions } from "@/components/invitation-actions";
import { TeamSummary as TeamSummaryCard } from "@/components/team-summary";
import { teamSummary } from "@/lib/teams";
import { DashboardArenaList } from "@/components/dashboard-arena-list";
import { Card, Button } from "@/components/ui";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const current = await getCurrentPlayer();
  if (!current) redirect("/login");

  const { user, profile } = current;
  const isAdmin = user.role === "admin";

  const registrations = await prisma.eventRegistration.findMany({
    where: { playerId: profile.id },
    include: { event: true },
    orderBy: { registeredAt: "desc" },
  });

  const activeSessions = await prisma.session.findMany({
    where: {
      status: { in: ["waiting", "live", "paused"] },
      OR: [
        { event: { registrations: { some: { playerId: profile.id, status: "active" } } } },
        { participants: { some: { playerId: profile.id } } },
      ],
    },
    select: {
      id: true,
      status: true,
      event: { select: { name: true, slug: true } },
      participants: { where: { playerId: profile.id }, select: { id: true }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  const arenaSessions = activeSessions.filter((session) => isArenaEventSlug(session.event.slug));

  const teams = await prisma.team.findMany({
    where: { members: { some: { playerId: profile.id } } },
    include: {
      event: true,
      members: { include: { player: true } },
      invitations: { include: { invitee: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const invitations = await prisma.teamInvitation.findMany({
    where: { inviteeId: profile.id, status: "pending" },
    include: { team: { include: { event: true, members: { include: { player: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  const announcements = await prisma.announcement.findMany({
    orderBy: { publishedAt: "desc" },
    take: 5,
  });

  const results = await prisma.result.findMany({
    where: { participant: { playerId: profile.id }, status: "published" },
    include: { session: { include: { event: true } } },
    orderBy: { publishedAt: "desc" },
    take: 10,
  });

  const teamByEventId = new Map(teams.map((team) => [team.eventId, team]));

  return (
    <main className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="app-stage__eyebrow">PLAYER / DASHBOARD</p>
          <h1 className="app-stage__title">Player Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          {!isAdmin && (
            <Link href="/join">
              <Button>Arena</Button>
            </Link>
          )}
          <span className="app-stage__chip">{user.email}</span>
        </div>
      </div>

      <ProfileForm
        initial={{
          fullName: profile.fullName,
          playerName: profile.playerName,
          year: profile.year,
          rollNumber: profile.rollNumber,
        }}
      />

      <section>
        <h2 className="mb-3 text-xl font-semibold">Join Arena</h2>
        <DashboardArenaList
          initialSessions={arenaSessions.map((session) => ({
            id: session.id,
            status: session.status,
            event: session.event,
            hasParticipant: session.participants.length > 0,
          }))}
        />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">My Registrations</h2>
        {registrations.length === 0 ? (
          <Card><p className="text-text-secondary">No registrations yet.</p></Card>
        ) : (
          <div className="grid gap-3">
            {registrations.map((r) => {
              const design = getEventDesign(r.event.slug);
              const team = teamByEventId.get(r.event.id);
              return (
                <Card
                  key={r.id}
                  className="app-stage__panel"
                  style={design ? eventAccentStyle(design) : undefined}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{r.event.name}</h3>
                      <p className="text-sm text-text-secondary">
                        {r.event.category} · {r.status}
                      </p>
                      {team && (
                        <p className="text-sm text-text-secondary">Team: {team.name}</p>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section id="teams">
        <h2 className="mb-3 text-xl font-semibold">My Teams</h2>
        {teams.length === 0 ? (
          <Card><p className="text-text-secondary">No teams yet.</p></Card>
        ) : (
          <div className="grid gap-3">
            {teams.map((team) => (
              <Card key={team.id}>
                <h3 className="font-semibold">{team.name}</h3>
                <p className="text-sm text-text-secondary">{team.event.name} · {team.status}</p>
                <div className="mt-2">
                  <TeamSummaryCard summary={teamSummary(team, profile.id)} />
                </div>
                <div className="mt-3">
                  <Link href={`/events/${team.event.slug}`} className="text-sm font-semibold text-accent-highlight">
                    Manage on event page →
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Pending Invitations</h2>
        {invitations.length === 0 ? (
          <Card><p className="text-text-secondary">No pending invitations.</p></Card>
        ) : (
          <div className="grid gap-3">
            {invitations.map((inv) => (
              <Card key={inv.id}>
                <p className="font-semibold">{inv.team.name}</p>
                <p className="text-sm text-text-secondary">{inv.team.event.name}</p>
                <div className="mt-2">
                  <InvitationActions invitationId={inv.id} />
                </div>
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
            {announcements.map((a) => (
              <Card key={a.id}>
                <h3 className="font-semibold">{a.title}</h3>
                <p className="mt-1 text-sm text-text-secondary">{a.body}</p>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">My Results</h2>
          <Link href="/leaderboard" className="text-sm text-text-secondary hover:text-text-primary">
            Leaderboards →
          </Link>
        </div>
        {results.length === 0 ? (
          <Card><p className="text-text-secondary">No results yet.</p></Card>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-text-secondary">
                  <th className="px-3 py-2 font-medium">Event</th>
                  <th className="px-3 py-2 font-medium">Score</th>
                  <th className="px-3 py-2 font-medium">Rank</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Published</th>
                  <th className="px-3 py-2 font-medium">Details</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} className="border-b border-white/5">
                    <td className="px-3 py-2 font-medium">{r.session.event.name}</td>
                    <td className="px-3 py-2 font-mono">{r.totalScore}</td>
                    <td className="px-3 py-2 font-mono">{r.rank ?? "-"}</td>
                    <td className="px-3 py-2 text-text-secondary">{r.status}</td>
                    <td className="px-3 py-2 text-text-secondary">{r.publishedAt ? new Date(r.publishedAt).toLocaleDateString() : "—"}</td>
                    <td className="px-3 py-2">
                      <Link className="text-sm text-accent underline" href={`/results/${r.id}`}>Details</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div>
        <Link href="/events">
          <Button>Browse Events</Button>
        </Link>
      </div>
    </main>
  );
}