"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui";
import { PlayerSearch, type PlayerOption } from "@/components/player-search";
import { TEAM_MAX_SIZE, TEAM_MIN_SIZE } from "@/lib/teams";

export function TeamCreateForm({ eventId, leaderId }: { eventId: string; leaderId: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [members, setMembers] = useState<PlayerOption[]>([]);
  const [status, setStatus] = useState("");
  const memberIds = members.map((member) => member.id);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Creating...");
    const res = await fetch("/api/teams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, name, phone, inviteeIds: memberIds }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setStatus(data.error || "Failed");
      return;
    }
    setName("");
    setPhone("");
    setMembers([]);
    setStatus("Created");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex gap-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Team name" required />
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" required />
        <Button type="submit">Create Team</Button>
      </div>
      <PlayerSearch
        excludeIds={[leaderId, ...memberIds]}
        onSelect={(player) =>
          setMembers((current) => (current.some((member) => member.id === player.id) ? current : [...current, player]))
        }
      />
      <p className="text-sm text-text-secondary">
        Team rules: 2–4 players (minimum {TEAM_MIN_SIZE}, maximum {TEAM_MAX_SIZE}) including the leader. {members.length} teammate(s) selected.
      </p>
      {members.length > 0 && (
        <p className="text-sm text-text-secondary">Selected: {members.map((member) => member.playerName).join(", ")}</p>
      )}
      {status && <span className="text-sm text-text-secondary">{status}</span>}
    </form>
  );
}
