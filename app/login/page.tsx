import Link from "next/link";
import { Button, Card, Input } from "@/components/ui";

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <Card>
        <p className="app-stage__eyebrow">ARCHIVED DESIGN</p>
        <h1 className="mb-4 mt-1 text-2xl font-bold">Login</h1>
        <p className="mb-4 rounded border border-white/10 bg-white/5 p-3 text-sm text-text-secondary">
          Authentication is disabled in this read-only archive. No sign-in request is made and no
          credentials are stored.
        </p>
        <form className="space-y-3">
          <fieldset disabled className="space-y-3 opacity-60">
            <Input type="email" placeholder="Email" aria-label="Email (disabled)" />
            <Input type="password" placeholder="Password" aria-label="Password (disabled)" />
            <Button type="submit" className="w-full">Sign In</Button>
          </fieldset>
        </form>
        <p className="mt-4 text-sm text-text-secondary">
          Explore a real player snapshot instead: <Link href="/dashboard" className="text-accent">Player dashboard</Link>
        </p>
        <p className="mt-2 text-sm text-text-secondary">
          No account? <Link href="/register" className="text-accent">Registration design</Link>
        </p>
      </Card>
    </main>
  );
}
