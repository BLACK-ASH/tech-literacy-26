import { ARCHIVED_AUDIT_LOGS } from "@/data";
import { Card } from "@/components/ui";

export default function AdminAuditPage() {
  const logs = ARCHIVED_AUDIT_LOGS.slice(0, 200);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Audit Logs</h1>
        <p className="mt-1 text-sm text-text-secondary">
          The {logs.length} most recent recorded actions.
        </p>
      </div>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-secondary">
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Entity ID</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-white/5">
                  <td className="px-4 py-3 font-mono">{log.action}</td>
                  <td className="px-4 py-3">{log.entityType}</td>
                  <td className="px-4 py-3 font-mono text-text-secondary">{log.entityId ?? "—"}</td>
                  <td className="px-4 py-3 text-text-secondary">
                    {new Date(log.createdAt).toLocaleString("en-GB")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
