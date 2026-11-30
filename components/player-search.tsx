"use client";

import { useEffect, useState } from "react";
import { Button, Input } from "@/components/ui";

export type PlayerOption = {
  id: string;
  playerName: string;
  rollNumber: string;
  year: string;
};

export function PlayerSearch({ excludeIds = [], onSelect }: { excludeIds?: string[]; onSelect: (player: PlayerOption) => void }) {
  const [query, setQuery] = useState("");
  const [players, setPlayers] = useState<PlayerOption[]>([]);
  const [resultQuery, setResultQuery] = useState("");
  const [error, setError] = useState("");
  const [errorQuery, setErrorQuery] = useState("");

  const needle = query.trim();
  const isCurrent = resultQuery === needle;
  const currentError = errorQuery === needle ? error : "";
  const status = !needle ? "" : currentError || (isCurrent ? "" : "Searching...");
  const visiblePlayers = isCurrent ? players.filter((player) => !excludeIds.includes(player.id)) : [];

  useEffect(() => {
    const search = query.trim();
    if (!search) return;

    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/players/search?q=${encodeURIComponent(search)}`);
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setPlayers([]);
          setError(data.error || "Search failed");
          setErrorQuery(search);
          setResultQuery("");
          return;
        }
        setPlayers(data.players ?? []);
        setError("");
        setErrorQuery("");
        setResultQuery(search);
      } catch {
        if (!active) return;
        setPlayers([]);
        setError("Search failed");
        setErrorQuery(search);
        setResultQuery("");
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <div className="space-y-2">
      <Input
        aria-label="Search players by display name"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search players by name"
      />
      {status && <p className="text-sm text-text-secondary">{status}</p>}
      {!status && needle && visiblePlayers.length === 0 && (
        <p className="text-sm text-text-secondary">No players found</p>
      )}
      {visiblePlayers.length > 0 && (
        <ul className="space-y-1 text-sm">
          {visiblePlayers.map((player) => (
            <li key={player.id} className="flex items-center justify-between gap-2">
              <span>{player.playerName} ({player.rollNumber}, Year {player.year})</span>
              <Button
                type="button"
                onClick={() => {
                  onSelect(player);
                  setPlayers([]);
                  setResultQuery("");
                  setError("");
                  setErrorQuery("");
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
