"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

export function MemberRemoveButton({ teamId, playerId }: { teamId: string; playerId: string }) {
  const router = useRouter();

  async function remove() {
    const res = await fetch(`/api/teams/${teamId}/members/${playerId}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Failed");
      return;
    }
    router.refresh();
  }

  return <Button onClick={remove}>Remove</Button>;
}