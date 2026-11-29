import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import {
  addRegistrationAction,
  deleteRegistrationAction,
} from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminRegistrationsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const [events, registrations] = await Promise.all([
    prisma.event.findMany({ orderBy: { name: "asc" } }),
    prisma.eventRegistration.findMany({
      include: {
        event: { select: { id: true, name: true } },
        player: { select: { id: true, fullName: true, playerName: true, rollNumber: true } },
      },
      orderBy: { registeredAt: "desc" },
      take: 500,
    }),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Registrations</h1>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Add Registration / Walk-in</h2>
        <form action={addRegistrationAction} className="grid gap-3 md:grid-cols-4">
          <select name="eventId" className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary" required>
            <option value="">Select event</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>{event.name}</option>
            ))}
          </select>
          <Input name="rollNumber" placeholder="Roll number" required />
          <Input name="fullName" placeholder="Full name (walk-in)" />
          <Button type="submit">Add</Button>
        </form>
      </Card>

      <div className="space-y-2">
        {registrations.map((registration) => (
          <Card key={registration.id}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold">{registration.player.playerName} ({registration.player.rollNumber})</p>
                <p className="text-sm text-text-secondary">
                  {registration.event.name} · {registration.status} · {new Date(registration.registeredAt).toLocaleString()}
                </p>
              </div>
              <form action={deleteRegistrationAction}>
                <input type="hidden" name="id" value={registration.id} />
                <Button type="submit">Remove</Button>
              </form>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}