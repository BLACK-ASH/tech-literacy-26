"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui";

type PlayerOption = {
  id: string;
  playerName: string;
  rollNumber: string;
  year: string;
};

export function PlayerSearch({ excludeIds = [], onSelect }: { excludeIds?: string[]; onSelect: (player: PlayerOption) => void }) {
  const [query, setQuery] = useState("");
  const [players, setPlayers] = useState<PlayerOption[]>([]);
  const [status, setStatus] = useState("");

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setStatus("Searching...");
    const res = await fetch(`/api/players/search?q=${encodeURIComponent(query)}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setPlayers([]);
      setStatus(data.error || "Search failed");
      return;
    }
    setPlayers((data.players ?? []).filter((player: PlayerOption) => !excludeIds.includes(player.id)));
    setStatus("");
  }

  return (
    <div className="space-y-2">
      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          aria-label="Search players by display name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search players by name"
        />
        <Button type="submit">Search</Button>
      </form>
      {status && <p className="text-sm text-text-secondary">{status}</p>}
      {players.length > 0 && (
        <ul className="space-y-1 text-sm">
          {players.map((player) => (
            <li key={player.id} className="flex items-center justify-between gap-2">
              <span>{player.playerName} ({player.rollNumber}, Year {player.year})</span>
              <Button
                type="button"
                onClick={() => {
                  onSelect(player);
                  setPlayers([]);
                  setQuery("");
                }}
              >
                Add
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
