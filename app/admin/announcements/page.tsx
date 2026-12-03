import { ARCHIVED_ANNOUNCEMENTS, EVENT_BY_ID } from "@/data";
import { Card } from "@/components/ui";

export default function AdminAnnouncementsPage() {
  const announcements = [...ARCHIVED_ANNOUNCEMENTS].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  return (
    <main className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Announcements</h1>
        <p className="mt-1 text-sm text-text-secondary">
          {announcements.length} archived announcements. Session pass codes are withheld.
        </p>
      </div>

      <div className="space-y-3">
        {announcements.map((announcement) => (
          <Card key={announcement.id}>
            <p className="font-semibold">{announcement.title}</p>
            <p className="text-sm text-text-secondary">
              {announcement.scope}
              {announcement.eventId ? ` · ${EVENT_BY_ID[announcement.eventId]?.name ?? "Event"}` : ""} ·{" "}
              {new Date(announcement.publishedAt).toLocaleString("en-GB")}
            </p>
            <p className="mt-2 whitespace-pre-line text-sm">{announcement.body}</p>
          </Card>
        ))}
      </div>
    </main>
  );
}
