"use client";

import Link from "next/link";
import { EventRegistration } from "@/components/event-registration";
import { InviteForm } from "@/components/invite-form";
import { MemberRemoveButton } from "@/components/member-remove-button";
import { TeamCreateForm } from "@/components/team-create-form";
import { TeamSummary } from "@/components/team-summary";
import type { EventTeamManagement } from "@/lib/event-page-data";
import type { TeamSummary as TeamSummaryData } from "@/lib/teams";

type Props = {
  eventId: string;
  authenticated: boolean;
  registered: boolean;
  registrationOpen: boolean;
  playerId: string | null;
  teamSummary: TeamSummaryData | null;
  teamManagement: EventTeamManagement | null;
};

export function TeamEventPanel({
  eventId,
  authenticated,
  registered,
  registrationOpen,
  playerId,
  teamSummary,
  teamManagement,
}: Props) {
  return (
    <section className="detail-panel detail-panel--actions">
      <p className="detail-panel__eyebrow">Registration</p>
      <h2>{teamManagement ? "Your team" : "Join with a team"}</h2>
      <p className="detail-state">{registrationOpen ? "Registration open" : "Registration closed"}</p>

      {!authenticated ? (
        <Link href="/login" className="detail-login">Login to register</Link>
      ) : teamManagement ? (
        <div className="space-y-4">
          {teamSummary && <TeamSummary summary={teamSummary} />}
          {teamManagement.leaderId === playerId && teamManagement.registrationOpen && (
            <>
              {teamManagement.members.some((m) => m.playerId !== playerId) && (
                <div className="space-y-1 text-sm">
                  {teamManagement.members
                    .filter((m) => m.playerId !== playerId)
                    .map((m) => (
                      <div key={m.playerId} className="flex items-center justify-between gap-2">
                        <span>{m.playerName} ({m.rollNumber})</span>
                        <MemberRemoveButton teamId={teamManagement.id} playerId={m.playerId} />
                      </div>
                    ))}
                </div>
              )}
              <InviteForm
                teamId={teamManagement.id}
                excludeIds={[
                  playerId ?? "",
                  ...teamManagement.members.map((m) => m.playerId),
                  ...teamManagement.invitations.map((inv) => inv.inviteeId),
                ].filter(Boolean)}
              />
            </>
          )}
          <EventRegistration eventId={eventId} registered={registered} />
        </div>
      ) : (
        <div className="space-y-4">
          {playerId && <TeamCreateForm eventId={eventId} leaderId={playerId} />}
          <EventRegistration eventId={eventId} registered={registered} />
        </div>
      )}
    </section>
  );
}