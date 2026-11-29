"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui";

export function InviteForm({ teamId }: { teamId: string }) {
  const router = useRouter();
  const [rollNumber, setRollNumber] = useState("");
  const [status, setStatus] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Inviting...");
    const res = await fetch(`/api/teams/${teamId}/invitations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rollNumber }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setStatus(data.error || "Failed");
      return;
    }
    setRollNumber("");
    setStatus("Invited");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input value={rollNumber} onChange={(e) => setRollNumber(e.target.value)} placeholder="Invitee roll number" required />
      <Button type="submit">Invite</Button>
      {status && <span className="text-sm text-text-secondary">{status}</span>}
    </form>
  );
}