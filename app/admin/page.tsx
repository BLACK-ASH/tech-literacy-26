import Link from "next/link";
import {
  ARCHIVE_COUNTS,
  ARCHIVED_ANNOUNCEMENTS,
  ARCHIVED_EVENTS,
  ARCHIVED_PLAYERS,
  ARCHIVED_REGISTRATIONS,
  ARCHIVED_RESULTS,
  ARCHIVED_SESSIONS,
  ARCHIVED_TEAMS,
} from "@/data";
import { Card } from "@/components/ui";

export default function AdminPage() {
  const activeRegistrations = ARCHIVED_REGISTRATIONS.filter(
    (registration) => registration.status === "active",
  ).length;

  const cards = [
    ["Players", ARCHIVED_PLAYERS.length, "/admin/players"],
    ["Events", ARCHIVED_EVENTS.length, "/events"],
    ["Active registrations", activeRegistrations, "/admin/registrations"],
    ["Teams", ARCHIVED_TEAMS.length, "/admin/teams"],
    ["Sessions", ARCHIVED_SESSIONS.length, "/admin/results"],
    ["Published results", ARCHIVED_RESULTS.length, "/admin/results"],
    ["Announcements", ARCHIVED_ANNOUNCEMENTS.length, "/admin/announcements"],
    ["All registrations", ARCHIVE_COUNTS.registrations, "/admin/registrations"],
  ] as const;

  return (
    <main className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Read-only snapshot of the original event administration data.
          </p>
        </div>
        <span className="app-stage__chip">READ-ONLY / NO AUTH</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        {cards.map(([label, value, href]) => (
          <Link key={label} href={href} className="block">
            <Card className="h-full transition-colors hover:border-accent-highlight/50">
              <p className="text-sm text-text-secondary">{label}</p>
              <p className="mt-1 text-2xl font-bold">{value}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <h2 className="text-lg font-semibold">What is preserved</h2>
        <p className="mt-2 text-sm text-text-secondary">
          Player profiles, event registrations, teams, published results and announcements are shown
          from the original production records. Emails, roll numbers, phone numbers, password hashes,
          session pass codes, audit logs and unpublished results are excluded. No create, update or
          delete action is available.
        </p>
      </Card>
    </main>
  );
}
