import Link from "next/link";
import {
  ARCHIVED_AUDIT_LOGS,
  ARCHIVED_EVENTS,
  ARCHIVED_PLAYERS,
  ARCHIVED_REGISTRATIONS,
  ARCHIVED_RESULTS,
  ARCHIVED_SESSIONS,
  ARCHIVED_TEAMS,
} from "@/data";
import { Card } from "@/components/ui";

export default function AdminPage() {
  const cards = [
    ["Players", ARCHIVED_PLAYERS.length, "/admin/players"],
    ["Events", ARCHIVED_EVENTS.length, "/events"],
    [
      "Registrations",
      ARCHIVED_REGISTRATIONS.filter((registration) => registration.status === "active").length,
      "/admin/registrations",
    ],
    ["Teams", ARCHIVED_TEAMS.length, "/admin/teams"],
    ["Sessions", ARCHIVED_SESSIONS.length, "/admin/sessions"],
    ["Pending Results", 0, "/admin/results"],
    ["Audit Logs", ARCHIVED_AUDIT_LOGS.length, "/admin/audit"],
  ] as const;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="mb-2 text-3xl font-bold">Admin Panel</h1>

      <div className="grid gap-4 md:grid-cols-4">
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
        <h2 className="text-lg font-semibold">Overview</h2>
        <p className="mt-2 text-sm text-text-secondary">
          Players, events, registrations, teams, sessions, results, announcements and audit activity
          recorded for TECH LITERACY DAY. {ARCHIVED_RESULTS.length} results are published.
        </p>
      </Card>
    </main>
  );
}
