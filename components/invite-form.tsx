"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { PlayerSearch } from "@/components/player-search";

type PlayerOption = {
  id: string;
  playerName: string;
  rollNumber: string;
  year: string;
};

export function InviteForm({ teamId, excludeIds = [] }: { teamId: string; excludeIds?: string[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<PlayerOption | null>(null);
  const [status, setStatus] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) {
      setStatus("Choose a player");
      return;
    }
    setStatus("Inviting...");
    const res = await fetch(`/api/teams/${teamId}/invitations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inviteeId: selected.id }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setStatus(data.error || "Failed");
      return;
    }
    setSelected(null);
    setStatus("Invited");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <PlayerSearch
        excludeIds={selected ? [...excludeIds, selected.id] : excludeIds}
        onSelect={(player) => {
          setSelected(player);
          setStatus("");
        }}
      />
      {selected && <p className="text-sm text-text-secondary">Selected: {selected.playerName}</p>}
      <div className="flex items-center gap-2">
        <Button type="submit">Invite</Button>
        {status && <span className="text-sm text-text-secondary">{status}</span>}
      </div>
    </form>
  );
}
