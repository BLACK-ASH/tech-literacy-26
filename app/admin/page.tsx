import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card } from "@/components/ui";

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
    </main>
  );
}