"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Button, Card, Input } from "@/components/ui";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    playerName: "",
    year: "",
    rollNumber: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const signUp = authClient.signUp.email as unknown as (opts: Record<string, unknown>) => Promise<{ error?: { message?: string } }>;
    const res = await signUp({
      email: form.email,
      password: form.password,
      name: form.fullName,
      fullName: form.fullName,
      playerName: form.playerName,
      year: form.year,
      rollNumber: form.rollNumber,
    });
    setLoading(false);
    if (res.error) {
      setError(res.error.message || "Registration failed");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <Card>
        <h1 className="mb-4 text-2xl font-bold">Register</h1>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input placeholder="Full name" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} required />
          <Input placeholder="Player name" value={form.playerName} onChange={(e) => update("playerName", e.target.value)} required />
          <Input placeholder="Year" value={form.year} onChange={(e) => update("year", e.target.value)} required />
          <Input placeholder="Roll number" value={form.rollNumber} onChange={(e) => update("rollNumber", e.target.value)} required />
          <Input type="email" placeholder="Email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
          <Input type="password" placeholder="Password" value={form.password} onChange={(e) => update("password", e.target.value)} required />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating account..." : "Register"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-text-secondary">
          Already have an account? <Link href="/login" className="text-accent">Login</Link>
        </p>
      </Card>
    </main>
  );
}