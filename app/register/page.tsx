import Link from "next/link";
import { Button, Card, Input } from "@/components/ui";

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <Card>
        <p className="app-stage__eyebrow">ARCHIVED DESIGN</p>
        <h1 className="mb-4 mt-1 text-2xl font-bold">Register</h1>
        <p className="mb-4 rounded border border-white/10 bg-white/5 p-3 text-sm text-text-secondary">
          Account creation is disabled in this read-only archive. No registration request is made.
        </p>
        <form className="space-y-3">
          <fieldset disabled className="space-y-3 opacity-60">
            <Input placeholder="Full name" aria-label="Full name (disabled)" />
            <Input placeholder="Player name" aria-label="Player name (disabled)" />
            <Input placeholder="Year" aria-label="Year (disabled)" />
            <Input placeholder="Roll number" aria-label="Roll number (disabled)" />
            <Input type="email" placeholder="Email" aria-label="Email (disabled)" />
            <Input type="password" placeholder="Password" aria-label="Password (disabled)" />
            <Button type="submit" className="w-full">Register</Button>
          </fieldset>
        </form>
        <p className="mt-4 text-sm text-text-secondary">
          Already have an account? <Link href="/login" className="text-accent">Login design</Link>
        </p>
        <p className="mt-2 text-sm text-text-secondary">
          <Link href="/dashboard" className="text-accent">View the player dashboard snapshot</Link>
        </p>
      </Card>
    </main>
  );
}
