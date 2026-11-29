import Link from "next/link";
import { prisma } from "@/lib/db";
import { Card, Button } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await prisma.event.findMany({ orderBy: { createdAt: "asc" } }).catch(() => []);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="mb-6 text-3xl font-bold">Events</h1>
      {events.length === 0 ? (
        <Card>
          <p className="text-text-secondary">No events published yet.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((event) => (
            <Card key={event.id}>
              <h2 className="text-xl font-semibold">{event.name}</h2>
              <p className="mt-1 text-sm text-text-secondary">{event.category}</p>
              <p className="mt-2 text-sm">{event.description}</p>
              <div className="mt-4">
                <Link href={`/events/${event.slug}`}>
                  <Button>View Details</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}