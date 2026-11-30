import { TEAM_MAX_SIZE, TEAM_MIN_SIZE, type TeamSummary as TeamSummaryData } from "@/lib/teams";

export function TeamSummary({ summary }: { summary: TeamSummaryData }) {
  return (
    <div className="space-y-1 text-sm text-text-secondary">
      <p className="font-semibold text-text-primary">{summary.name}</p>
      <p>Leader: {summary.leader}</p>
      <p>Members: {summary.members.join(", ")} ({summary.members.length}/{TEAM_MAX_SIZE})</p>
      <p>Pending invitations: {summary.pending.length > 0 ? summary.pending.join(", ") : "None"}</p>
      <p>Status: {summary.eligible ? "Eligible" : `Not eligible yet — minimum ${TEAM_MIN_SIZE} accepted members required`}</p>
    </div>
  );
}
