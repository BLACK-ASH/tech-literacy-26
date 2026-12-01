export type ParticipantRow = {
  id: string;
  playerId: string;
  playerName: string | null;
  rollNumber: string | null;
  status: string;
  joinedAt: Date;
  lastSeenAt: Date | null;
  warningsCount: number;
  terminatedReason: string | null;
  score: number;
  progress: { completed: number; total: number };
};

export type ParticipantBuckets = {
  waiting: ParticipantRow[];
  active: ParticipantRow[];
  finished: ParticipantRow[];
  terminated: ParticipantRow[];
};

export function allParticipantRows(participants?: ParticipantBuckets): ParticipantRow[] {
  if (!participants) return [];
  return [...participants.waiting, ...participants.active, ...participants.finished, ...participants.terminated].sort(
    (a, b) => b.score - a.score || (a.playerName ?? "").localeCompare(b.playerName ?? ""),
  );
}
