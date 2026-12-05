"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Card, Input } from "@/components/ui";

export default function LoginPage() {
  const [message, setMessage] = useState("");

  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <Card>
        <h1 className="mb-4 text-2xl font-bold">Login</h1>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setMessage("Sign-in is closed. TECH LITERACY DAY has ended.");
          }}
          className="space-y-3"
        >
          <Input type="email" placeholder="Email" aria-label="Email" required />
          <Input type="password" placeholder="Password" aria-label="Password" required />
          <Button type="submit" className="w-full">Sign In</Button>
        </form>
        {message && <p className="mt-3 text-sm text-text-secondary">{message}</p>}
        <p className="mt-4 text-sm text-text-secondary">
          No account? <Link href="/register" className="text-accent">Register</Link>
        </p>
      </Card>
    </main>
  );
}
