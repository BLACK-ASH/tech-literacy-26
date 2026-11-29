import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button } from "@/components/ui";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const [players, events, registrations, teams, sessions, pendingResults, auditLogs] = await Promise.all([
    prisma.playerProfile.count(),
    prisma.event.count(),
    prisma.eventRegistration.count({ where: { status: "active" } }),
    prisma.team.count(),
    prisma.session.count(),
    prisma.result.count({ where: { status: "pending" } }),
    prisma.auditLog.count(),
  ]);

  const sections = [
    { href: "/admin/players", label: "Players", desc: "CRUD, walk-in registration" },
    { href: "/admin/events", label: "Events", desc: "CRUD and registration toggle" },
    { href: "/admin/registrations", label: "Registrations", desc: "Manage event registrations" },
    { href: "/admin/teams", label: "Teams", desc: "Manage teams and members" },
    { href: "/admin/sessions", label: "Sessions", desc: "Digital session lifecycle and controls" },
    { href: "/admin/challenges", label: "Challenges", desc: "Challenges, quiz, typing, scoring" },
    { href: "/admin/results", label: "Results", desc: "Review scores and publish results" },
    { href: "/admin/announcements", label: "Announcements", desc: "Global and event notices" },
    { href: "/admin/audit", label: "Audit Logs", desc: "Administrative actions" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="mb-2 text-3xl font-bold">Admin Panel</h1>
        <span className="text-sm text-text-secondary">{admin.user.email}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Players", players],
          ["Events", events],
          ["Registrations", registrations],
          ["Teams", teams],
          ["Sessions", sessions],
          ["Pending Results", pendingResults],
          ["Audit Logs", auditLogs],
        ].map(([label, value]) => (
          <Card key={String(label)}>
            <p className="text-sm text-text-secondary">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((section) => (
          <Card key={section.href}>
            <h2 className="text-lg font-semibold">{section.label}</h2>
            <p className="mt-1 text-sm text-text-secondary">{section.desc}</p>
            <div className="mt-3">
              <Link href={section.href}>
                <Button>Open</Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}