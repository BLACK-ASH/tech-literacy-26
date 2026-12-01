"use client";

import { useRouter } from "next/navigation";
import { requestFullscreenThenNavigate } from "@/lib/arena-entry";
import { Button } from "./ui";

export function ArenaEntryButton({ href, children }: { href: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <Button type="button" onClick={() => { void requestFullscreenThenNavigate(router, href); }}>
      {children}
    </Button>
  );
}
