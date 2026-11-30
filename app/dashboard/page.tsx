import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { ProfileForm } from "@/components/profile-form";
import { TeamCreateForm } from "@/components/team-create-form";
import { InviteForm } from "@/components/invite-form";
import { InvitationActions } from "@/components/invitation-actions";
import { MemberRemoveButton } from "@/components/member-remove-button";
import { TeamSummary as TeamSummaryCard } from "@/components/team-summary";
import { teamSummary } from "@/lib/teams";
import { Card, Button } from "@/components/ui";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const current = await getCurrentPlayer();
  if (!current) redirect("/login");

  const { user, profile } = current;

  const registrations = await prisma.eventRegistration.findMany({
    where: { playerId: profile.id },
    include: { event: true },
    orderBy: { registeredAt: "desc" },
  });

  const teamEvents = await prisma.event.findMany({
    where: {
      published: true,
      registrationOpen: true,
      participationType: { contains: "team" },
    },
    orderBy: { scheduleStart: "asc" },
  });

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

  const openTeamEvents = teamEvents.filter((event) => !teams.some((team) => team.eventId === event.id));
  const teamByEventId = new Map(teams.map((team) => [team.eventId, team]));

  return (
    <main className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="app-stage__eyebrow">PLAYER / DASHBOARD</p>
          <h1 className="app-stage__title">Player Dashboard</h1>
        </div>
        <span className="app-stage__chip">{user.email}</span>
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
        <h2 className="mb-3 text-xl font-semibold">Create a Team</h2>
        {openTeamEvents.length === 0 ? (
          <Card><p className="text-text-secondary">No open team events.</p></Card>
        ) : (
          <div className="grid gap-3">
            {openTeamEvents.map((event) => (
              <Card key={event.id}>
                <h3 className="font-semibold">{event.name}</h3>
                <p className="text-sm text-text-secondary">{event.category} · {event.participationType}</p>
                <div className="mt-3">
                  <TeamCreateForm eventId={event.id} leaderId={profile.id} />
                </div>
              </Card>
            ))}
          </div>
        )}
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
                {team.leaderId === profile.id && team.event.registrationOpen && team.members.some((m) => m.playerId !== profile.id) && (
                  <div className="mt-2 space-y-1 text-sm">
                    {team.members
                      .filter((m) => m.playerId !== profile.id)
                      .map((m) => (
                        <div key={m.id} className="flex items-center justify-between gap-2">
                          <span>{m.player.playerName} ({m.player.rollNumber})</span>
                          <MemberRemoveButton teamId={team.id} playerId={m.playerId} />
                        </div>
                      ))}
                  </div>
                )}
                {team.leaderId === profile.id && team.event.registrationOpen && (
                  <div className="mt-3">
                    <InviteForm
                      teamId={team.id}
                      excludeIds={[
                        profile.id,
                        ...team.members.map((m) => m.playerId),
                        ...team.invitations.map((inv) => inv.inviteeId),
                      ]}
                    />
                  </div>
                )}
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
          <div className="grid gap-3">
            {results.map((r) => (
              <Card key={r.id}>
                <p className="font-semibold">{r.session.event.name}</p>
                <p className="text-sm text-text-secondary">
                  Score: {r.totalScore} · Rank: {r.rank ?? "-"} · Status: {r.status}
                </p>
              </Card>
            ))}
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