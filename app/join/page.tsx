"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Input } from "@/components/ui";

export default function JoinPage() {
  const router = useRouter();
  const [passCode, setPassCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function join() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/sessions/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Join failed");
        return;
      }
      router.push(`/arena/${data.session.id}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <Card>
        <h1 className="mb-4 text-2xl font-bold">Join Session</h1>
        <Input value={passCode} onChange={(e) => setPassCode(e.target.value)} placeholder="Pass code" />
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
        <div className="mt-4">
          <Button onClick={join} disabled={loading || !passCode}>
            {loading ? "Joining..." : "Join"}
          </Button>
        </div>
      </Card>
    </main>
  );
}