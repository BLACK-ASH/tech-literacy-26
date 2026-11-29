"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

export function InvitationActions({ invitationId }: { invitationId: string }) {
  const router = useRouter();

  async function act(action: "accept" | "reject") {
    const res = await fetch(`/api/invitations/${invitationId}/${action}`, { method: "POST" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Failed");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex gap-2">
      <Button onClick={() => act("accept")}>Accept</Button>
      <Button onClick={() => act("reject")}>Reject</Button>
    </div>
  );
}