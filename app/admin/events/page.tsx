import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import {
  createEventAction,
  updateEventAction,
  deleteEventAction,
} from "../actions";

export const dynamic = "force-dynamic";

const textareaClass =
  "w-full rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-accent";

export default async function AdminEventsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const events = await prisma.event.findMany({
    include: { _count: { select: { registrations: true, teams: true } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Events</h1>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Create Event</h2>
        <form action={createEventAction} className="grid gap-3">
          <Input name="name" placeholder="Name" required />
          <Input name="slug" placeholder="Slug (optional)" />
          <Input name="category" placeholder="Category" />
          <Input name="mode" placeholder="Mode" />
          <Input name="participationType" placeholder="Participation type" />
          <Input name="durationMinutes" placeholder="Duration minutes" type="number" />
          <textarea name="description" placeholder="Description" required className={textareaClass} />
          <textarea name="rules" placeholder="Rules" className={textareaClass} />
          <textarea name="instructions" placeholder="Instructions" className={textareaClass} />
          <Input name="prepDescription" placeholder="Prep description" />
          <Input name="venue" placeholder="Venue" />
          <Input name="scheduleStart" type="datetime-local" />
          <Input name="scheduleEnd" type="datetime-local" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="registrationOpen" defaultChecked /> Registration open
          </label>
          <Button type="submit">Create Event</Button>
        </form>
      </Card>

      <div className="space-y-4">
        {events.map((event) => (
          <Card key={event.id}>
            <form action={updateEventAction} className="grid gap-3">
              <input type="hidden" name="id" value={event.id} />
              <Input name="name" defaultValue={event.name} />
              <Input name="slug" defaultValue={event.slug} />
              <Input name="category" defaultValue={event.category} />
              <Input name="mode" defaultValue={event.mode} />
              <Input name="participationType" defaultValue={event.participationType} />
              <Input name="durationMinutes" defaultValue={event.durationMinutes} type="number" />
              <textarea name="description" defaultValue={event.description} className={textareaClass} />
              <textarea name="rules" defaultValue={event.rules} className={textareaClass} />
              <textarea name="instructions" defaultValue={event.instructions} className={textareaClass} />
              <Input name="prepDescription" defaultValue={event.prepDescription ?? ""} />
              <Input name="venue" defaultValue={event.venue ?? ""} />
              <Input name="scheduleStart" type="datetime-local" defaultValue={event.scheduleStart ? new Date(event.scheduleStart).toISOString().slice(0, 16) : ""} />
              <Input name="scheduleEnd" type="datetime-local" defaultValue={event.scheduleEnd ? new Date(event.scheduleEnd).toISOString().slice(0, 16) : ""} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="registrationOpen" defaultChecked={event.registrationOpen} /> Registration open
              </label>
              <div className="flex gap-2">
                <Button type="submit">Update</Button>
              </div>
            </form>
            <form action={deleteEventAction} className="mt-2">
              <input type="hidden" name="id" value={event.id} />
              <Button type="submit">Delete</Button>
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