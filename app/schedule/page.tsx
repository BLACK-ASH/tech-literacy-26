import { prisma } from "@/lib/db";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const events = await prisma.event.findMany({
    where: { scheduleStart: { not: null } },
    orderBy: { scheduleStart: "asc" },
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-6 text-3xl font-bold">Schedule</h1>
      {events.length === 0 ? (
        <Card>
          <p className="text-text-secondary">Schedule will be announced soon.</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {events.map((event) => (
            <Card key={event.id}>
              <h2 className="font-semibold">{event.name}</h2>
              <p className="mt-1 text-sm text-text-secondary">
                {event.scheduleStart?.toLocaleString()} - {event.scheduleEnd?.toLocaleString()}
              </p>
              <p className="mt-1 text-sm text-text-secondary">{event.venue ?? "Venue TBA"}</p>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}