"use client";

import { useState } from "react";
import { Button, Card, Input } from "@/components/ui";

type Profile = {
  fullName: string;
  playerName: string;
  year: string;
  rollNumber: string;
};

export function ProfileForm({ initial }: { initial: Profile }) {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Saving...");
    const res = await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setStatus(data.error || "Failed");
      return;
    }
    setStatus("Saved");
  }

  return (
    <Card>
      <h2 className="mb-3 font-semibold">Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-2">
        <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Full name" />
        <Input value={form.playerName} onChange={(e) => setForm({ ...form, playerName: e.target.value })} placeholder="Player name" />
        <Input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="Year" />
        <Input value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} placeholder="Roll number" />
        <div className="flex items-center gap-3">
          <Button type="submit">Save Profile</Button>
          {status && <span className="text-sm text-text-secondary">{status}</span>}
        </div>
      </form>
    </Card>
  );
}