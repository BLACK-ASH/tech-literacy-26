import { NextResponse, type NextRequest } from "next/server";

// Single-process, in-memory limits. A restart clears counters; no Redis by design.
const hits = new Map<string, { count: number; resetAt: number }>();

function limit(key: string, max: number, now: number) {
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + 60_000 });
    return null;
  }
  entry.count += 1;
  if (entry.count > max) return Math.ceil((entry.resetAt - now) / 1000);
  return null;
}

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  let max = 0;
  if (path.startsWith("/api/auth/sign-in")) max = 5;
  else if (path.startsWith("/api/auth/sign-up")) max = 10;
  else if (path === "/api/sessions/join") max = 10;
  else if (/\/api\/arena\/[^/]+\/(run|submit)$/.test(path)) max = 30;
  if (!max) return NextResponse.next();

  const retryAfter = limit(`${path}:${ip}`, max, Date.now());
  if (retryAfter === null) return NextResponse.next();
  return NextResponse.json(
    { error: "Too many requests" },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}

export const config = {
  matcher: ["/api/auth/sign-in/:path*", "/api/auth/sign-up/:path*", "/api/sessions/join", "/api/arena/:sessionId/run", "/api/arena/:sessionId/submit"],
};
