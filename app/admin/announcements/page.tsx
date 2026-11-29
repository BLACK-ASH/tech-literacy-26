import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import {
  createAnnouncementAction,
  deleteAnnouncementAction,
} from "../actions";

export const dynamic = "force-dynamic";

const textareaClass =
  "w-full rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-accent";

export default async function AdminAnnouncementsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const [events, announcements] = await Promise.all([
    prisma.event.findMany({ orderBy: { name: "asc" } }),
    prisma.announcement.findMany({ orderBy: { publishedAt: "desc" }, take: 200 }),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Announcements</h1>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Create Announcement</h2>
        <form action={createAnnouncementAction} className="grid gap-3">
          <Input name="title" placeholder="Title" required />
          <textarea name="body" placeholder="Body" required className={textareaClass} />
          <select name="scope" className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary">
            <option value="global">Global</option>
            <option value="event">Event</option>
          </select>
          <select name="eventId" className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary">
            <option value="">No event</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>{event.name}</option>
            ))}
          </select>
          <Button type="submit">Publish</Button>
        </form>
      </Card>

      <div className="space-y-3">
        {announcements.map((announcement) => (
          <Card key={announcement.id}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold">{announcement.title}</p>
                <p className="text-sm text-text-secondary">{announcement.scope} · {new Date(announcement.publishedAt).toLocaleString()}</p>
                <p className="mt-1 text-sm">{announcement.body}</p>
              </div>
              <form action={deleteAnnouncementAction}>
                <input type="hidden" name="id" value={announcement.id} />
                <Button type="submit">Delete</Button>
              </form>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}