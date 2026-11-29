import { NextResponse } from "next/server";
import { consumeRateLimit } from "./rate-limit";

export function rateLimitOrResponse(playerId: string, action: string) {
  const retryAfter = consumeRateLimit(playerId, action);
  if (retryAfter === null) return null;
  return NextResponse.json(
    { error: "Too many requests" },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}
