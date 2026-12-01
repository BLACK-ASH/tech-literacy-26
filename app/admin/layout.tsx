import { AdminShell } from "@/components/admin/admin-shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-stage app-stage--admin">
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
