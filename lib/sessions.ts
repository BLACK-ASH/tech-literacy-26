import { randomBytes } from "crypto";
import { prisma } from "./db";

export type SessionStatus = "created" | "waiting" | "live" | "paused" | "ended";

export function generatePassCode() {
  return randomBytes(4).toString("hex").toUpperCase();
}

export async function createUniquePassCode() {
  for (let i = 0; i < 10; i++) {
    const code = generatePassCode();
    const existing = await prisma.session.findUnique({ where: { passCode: code } });
    if (!existing) return code;
  }
  throw new Error("Could not generate pass code");
}

export function computeRemaining(session: {
  status: string;
  durationSeconds: number;
  remainingSeconds: number;
  startedAt: Date | null;
}) {
  if (session.status === "live" && session.startedAt) {
    const elapsed = Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000);
    return Math.max(0, session.remainingSeconds - elapsed);
  }
  if (session.status === "ended") return 0;
  return Math.max(0, session.remainingSeconds);
}

export function isLiveTransitionAllowed(current: string, next: SessionStatus) {
  const allowed: Record<string, SessionStatus[]> = {
    created: ["waiting", "live", "ended"],
    waiting: ["live", "ended"],
    live: ["paused", "ended"],
    paused: ["live", "ended"],
    ended: [],
  };
  return (allowed[current] || []).includes(next);
}