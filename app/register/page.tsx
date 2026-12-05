"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Card, Input } from "@/components/ui";

export default function RegisterPage() {
  const [message, setMessage] = useState("");

  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <Card>
        <h1 className="mb-4 text-2xl font-bold">Register</h1>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setMessage("Registration is closed. TECH LITERACY DAY has ended.");
          }}
          className="space-y-3"
        >
          <Input placeholder="Full name" aria-label="Full name" required />
          <Input placeholder="Player name" aria-label="Player name" required />
          <Input placeholder="Year" aria-label="Year" required />
          <Input placeholder="Roll number" aria-label="Roll number" required />
          <Input type="email" placeholder="Email" aria-label="Email" required />
          <Input type="password" placeholder="Password" aria-label="Password" required />
          <Button type="submit" className="w-full">Register</Button>
        </form>
        {message && <p className="mt-3 text-sm text-text-secondary">{message}</p>}
        <p className="mt-4 text-sm text-text-secondary">
          Already have an account? <Link href="/login" className="text-accent">Login</Link>
        </p>
      </Card>
    </main>
  );
}
