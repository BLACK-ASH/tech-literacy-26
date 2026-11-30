"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, Button, Input } from "@/components/ui";

export default function JoinPage() {
  const router = useRouter();
  const [passCode, setPassCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsAuth, setNeedsAuth] = useState(false);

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
      if (res.status === 401 || res.status === 403) {
        setNeedsAuth(true);
        setError("Sign in to join this session.");
        return;
      }
      setNeedsAuth(false);
      if (!res.ok) {
        setError(data.error || "Join failed");
        return;
      }
      router.push(`/arena/${data.session.id}`);
    } catch {
      setNeedsAuth(false);
      setError("Could not join. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-stage app-stage--arena">
      <p className="app-stage__eyebrow">DIGITAL ARENA / ENTRY</p>
      <h1 className="app-stage__title">Join Session</h1>
      <div className="mx-auto max-w-md">
        <Link href="/dashboard" className="text-sm text-text-secondary hover:text-text-primary">
          ← Back to dashboard
        </Link>
        <Card className="app-stage__panel mt-8">
          <Input value={passCode} onChange={(e) => setPassCode(e.target.value)} placeholder="Pass code" />
          {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
          {needsAuth && (
            <p className="mt-2 text-sm text-text-secondary">
              <Link href="/login" className="text-accent">Log in</Link> to join with your pass code.
            </p>
          )}
          <div className="app-stage__actions mt-4">
            <Button onClick={join} disabled={loading || !passCode}>
              {loading ? "Joining..." : "Join"}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
