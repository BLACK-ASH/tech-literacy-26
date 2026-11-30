import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentPlayer } from "@/lib/player";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { ProfileForm } from "@/components/profile-form";
import { TeamCreateForm } from "@/components/team-create-form";
import { InviteForm } from "@/components/invite-form";
import { InvitationActions } from "@/components/invitation-actions";
import { MemberRemoveButton } from "@/components/member-remove-button";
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
        <h2 className="mb-3 text-xl font-semibold">Join Arena</h2>
        {activeSessions.length === 0 ? (
          <Card><p className="text-text-secondary">No active sessions for your events yet.</p></Card>
        ) : (
          <div className="grid gap-3">
            {activeSessions.map((session) => (
              <Card key={session.id} className="app-stage__panel">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{session.event.name}</h3>
                    <p className="text-sm text-text-secondary">Session status: {session.status}</p>
                  </div>
                  <Link href={session.participants.length > 0 ? `/arena/${session.id}` : "/join"}>
                    <Button>{session.participants.length > 0 ? "Enter Arena" : "Join Arena"}</Button>
                  </Link>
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
                    </div>
                    {r.event.participationType?.toLowerCase().includes("team") && r.event.registrationOpen && (
                      <TeamCreateForm eventId={r.event.id} />
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">My Teams</h2>
        {teams.length === 0 ? (
          <Card><p className="text-text-secondary">No teams yet.</p></Card>
        ) : (
          <div className="grid gap-3">
            {teams.map((team) => (
              <Card key={team.id}>
                <h3 className="font-semibold">{team.name}</h3>
                <p className="text-sm text-text-secondary">{team.event.name} · {team.status}</p>
                <ul className="mt-2 text-sm">
                  {team.members.map((m) => (
                    <li key={m.id} className="flex items-center justify-between gap-2">
                      <span>{m.player.playerName} ({m.player.rollNumber})</span>
                      {team.leaderId === profile.id && m.playerId !== profile.id && team.event.registrationOpen && (
                        <MemberRemoveButton teamId={team.id} playerId={m.playerId} />
                      )}
                    </li>
                  ))}
                </ul>
                {team.leaderId === profile.id && team.event.registrationOpen && (
                  <div className="mt-3">
                    <InviteForm teamId={team.id} />
                  </div>
                )}
                {team.invitations.length > 0 && (
                  <div className="mt-3 space-y-1 text-sm">
                    <p className="font-medium">Invitations</p>
                    {team.invitations.map((inv) => (
                      <p key={inv.id} className="text-text-secondary">
                        {inv.invitee.playerName} — {inv.status}
                      </p>
                    ))}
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