import { ARCHIVED_PLAYERS } from "@/data";
import { PlayerDashboard } from "@/components/player-dashboard";

const DEFAULT_PLAYER =
  ARCHIVED_PLAYERS.find((player) => player.playerName === "SAHIL") ?? ARCHIVED_PLAYERS[0];

export default function DashboardPage() {
  return <PlayerDashboard playerId={DEFAULT_PLAYER.id} />;
}
