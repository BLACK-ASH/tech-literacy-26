import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const logs = await prisma.auditLog.findMany({
    include: { actor: { select: { email: true, role: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-4">
      <h1 className="text-3xl font-bold">Audit Logs</h1>
      {logs.map((log) => (
        <Card key={log.id}>
          <p className="font-semibold">{log.action}</p>
          <p className="text-sm text-text-secondary">
            {log.entityType} · {log.entityId} · {log.actor?.email ?? "system"} · {new Date(log.createdAt).toLocaleString()}
          </p>
          {log.payload ? <pre className="mt-2 overflow-auto text-xs">{JSON.stringify(log.payload)}</pre> : null}
        </Card>
      ))}
    </main>
  );
}