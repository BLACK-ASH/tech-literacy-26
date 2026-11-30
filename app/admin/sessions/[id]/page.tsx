import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { SessionControlRoom } from "@/components/admin/session-control-room";

export const dynamic = "force-dynamic";

export default async function AdminSessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");
  const { id } = await params;
  return <SessionControlRoom sessionId={id} />;
}
