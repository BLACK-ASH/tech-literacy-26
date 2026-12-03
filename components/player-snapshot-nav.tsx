"use client";

import { useRouter } from "next/navigation";

export function PlayerSnapshotNav({
  players,
  currentId,
}: {
  players: { id: string; playerName: string }[];
  currentId: string;
}) {
  const router = useRouter();

  return (
    <label className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
      View player snapshot
      <select
        value={currentId}
        onChange={(event) => router.push(`/dashboard/${event.target.value}`)}
        className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary"
      >
        {players.map((player) => (
          <option key={player.id} value={player.id}>
            {player.playerName}
          </option>
        ))}
      </select>
    </label>
  );
}
