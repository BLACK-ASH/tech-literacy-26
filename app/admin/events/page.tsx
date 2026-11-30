import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { CANONICAL_EVENT_SLUGS } from "@/lib/event-seed-data";
import { Card, Button, Input } from "@/components/ui";
import { updateEventAction } from "../actions";

export const dynamic = "force-dynamic";

const textareaClass =
  "w-full rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-accent";

export default async function AdminEventsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const events = await prisma.event.findMany({
    where: { slug: { in: CANONICAL_EVENT_SLUGS } },
    include: { _count: { select: { registrations: true, teams: true } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Events</h1>

      <div className="space-y-4">
        {events.map((event) => (
          <Card key={event.id}>
            <form action={updateEventAction} className="grid gap-3">
              <input type="hidden" name="id" value={event.id} />
              <textarea name="description" defaultValue={event.description} className={textareaClass} />
              <Input name="venue" defaultValue={event.venue ?? ""} />
              <Input
                name="scheduleStart"
                type="datetime-local"
                defaultValue={event.scheduleStart ? new Date(event.scheduleStart).toISOString().slice(0, 16) : ""}
              />
              <Input
                name="scheduleEnd"
                type="datetime-local"
                defaultValue={event.scheduleEnd ? new Date(event.scheduleEnd).toISOString().slice(0, 16) : ""}
              />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="registrationOpen" defaultChecked={event.registrationOpen} /> Registration open
              </label>
              <div className="flex gap-2">
                <Button type="submit">Update</Button>
              </div>
            </form>
            <p className="mt-2 text-sm text-text-secondary">
              {event._count.registrations} registrations · {event._count.teams} teams
            </p>
          </Card>
        ))}
      </div>
    </main>
  );
}
