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
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="app-stage__eyebrow" htmlFor="profile-full-name">Full name</label>
          <Input id="profile-full-name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Full name" />
        </div>
        <div>
          <label className="app-stage__eyebrow" htmlFor="profile-player-name">Player name</label>
          <Input id="profile-player-name" value={form.playerName} onChange={(e) => setForm({ ...form, playerName: e.target.value })} placeholder="Player name" />
        </div>
        <div>
          <label className="app-stage__eyebrow" htmlFor="profile-year">Year</label>
          <Input id="profile-year" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="Year" />
        </div>
        <div>
          <label className="app-stage__eyebrow" htmlFor="profile-roll-number">Roll number</label>
          <Input id="profile-roll-number" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} placeholder="Roll number" />
        </div>
        <div className="flex items-center gap-3">
          <Button type="submit">Save Profile</Button>
          {status && <span className="text-sm text-text-secondary">{status}</span>}
        </div>
      </form>
    </Card>
  );
}