import Link from "next/link";
import { Button, Card } from "@/components/ui";
import { prisma } from "@/lib/db";

export default async function HomePage() {
  const events = await prisma.event
    .findMany({ where: { published: true }, orderBy: { createdAt: "asc" } })
    .catch(() => []);
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <section className="hero mb-16">
        <h1 className="hero-title text-5xl font-bold tracking-tight md:text-7xl">
          TECH LITERACY DAY
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-text-secondary">
          Explore {events.length} confirmed events, register and compete in the
          Digital Arena.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/events">
            <Button>View Events</Button>
          </Link>
          <Link href="/register">
            <Button>Register</Button>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="font-semibold">Digital Arena</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Live coding, quiz and typing competitions.
          </p>
        </Card>
        <Card>
          <h2 className="font-semibold">Offline Events</h2>
          <p className="mt-2 text-sm text-text-secondary">
            UI Battle and Lackathon with team collaboration.
          </p>
        </Card>
        <Card>
          <h2 className="font-semibold">Results</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Published results and leaderboards after review.
          </p>
        </Card>
      </section>
    </main>
  );
}