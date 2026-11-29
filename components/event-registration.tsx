"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui";

export function EventRegistration({ eventId, registered }: { eventId: string; registered: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState("");

  async function register() {
    setStatus("Registering...");
    const res = await fetch(`/api/events/${eventId}/register`, { method: "POST" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setStatus(data.error || "Failed");
      return;
    }
    setStatus("Registered");
    router.refresh();
  }

  async function cancel() {
    setStatus("Cancelling...");
    const res = await fetch(`/api/events/${eventId}/register`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setStatus(data.error || "Failed");
      return;
    }
    setStatus("Cancelled");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3">
      {registered ? (
        <Button onClick={cancel}>Cancel Registration</Button>
      ) : (
        <Button onClick={register}>Register</Button>
      )}
      {status && <span className="text-sm text-text-secondary">{status}</span>}
    </div>
  );
}