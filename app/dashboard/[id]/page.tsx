import { ARCHIVED_PLAYERS } from "@/data";
import { PlayerDashboard } from "@/components/player-dashboard";

export const dynamicParams = false;

export function generateStaticParams() {
  return ARCHIVED_PLAYERS.map((player) => ({ id: player.id }));
}

export default async function DashboardSnapshotPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PlayerDashboard playerId={id} />;
}
