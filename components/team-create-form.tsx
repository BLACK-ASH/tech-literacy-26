"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui";
import { PlayerSearch } from "@/components/player-search";

export function TeamCreateForm({ eventId, leaderId }: { eventId: string; leaderId: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Creating...");
    const res = await fetch("/api/teams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, name, inviteeIds: memberIds }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setStatus(data.error || "Failed");
      return;
    }
    setName("");
    setMemberIds([]);
    setStatus("Created");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex gap-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Team name" required />
        <Button type="submit">Create Team</Button>
      </div>
      <PlayerSearch
        excludeIds={[leaderId, ...memberIds]}
        onSelect={(player) => setMemberIds((current) => (current.includes(player.id) ? current : [...current, player.id]))}
      />
      {memberIds.length > 0 && <p className="text-sm text-text-secondary">{memberIds.length} teammate(s) selected</p>}
      {status && <span className="text-sm text-text-secondary">{status}</span>}
    </form>
  );
}
