import assert from "node:assert/strict";
import test from "node:test";

test("auth client signs in through the current origin instead of hardcoded localhost:3000", async () => {
  const previousFetch = globalThis.fetch;
  const previousAppUrl = process.env.NEXT_PUBLIC_APP_URL;
  delete process.env.NEXT_PUBLIC_APP_URL;
  const requests: string[] = [];
  globalThis.fetch = (async (input: string | URL | Request) => {
    requests.push(typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url);
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }) as typeof fetch;

  try {
    const { authClient } = await import("../lib/auth-client");
    await authClient.signIn.email({ email: "player@example.test", password: "secret" }).catch(() => undefined);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousAppUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
    else process.env.NEXT_PUBLIC_APP_URL = previousAppUrl;
  }

  assert.ok(requests.length > 0, "sign-in must issue a request");
  assert.doesNotMatch(requests[0], /localhost:3000/, "auth must not hardcode port 3000");
  assert.match(requests[0], /^\/api\/auth\/sign-in\/email/, "auth must resolve against the current origin");
});
