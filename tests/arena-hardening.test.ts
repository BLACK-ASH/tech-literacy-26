import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

type FakeDocument = { documentElement?: { requestFullscreen?: () => Promise<void> } };

async function withDocument<T>(doc: FakeDocument | undefined, run: () => Promise<T>): Promise<T> {
  const globals = globalThis as { document?: FakeDocument };
  const previous = globals.document;
  if (doc === undefined) delete globals.document;
  else globals.document = doc;
  try {
    return await run();
  } finally {
    if (previous === undefined) delete globals.document;
    else globals.document = previous;
  }
}

function fakeRouter(onPush?: (href: string) => void) {
  const calls: string[] = [];
  return { calls, push: (href: string) => { calls.push(href); onPush?.(href); } };
}

test("fullscreen is requested before arena navigation when entry succeeds", async () => {
  const { requestFullscreenThenNavigate } = await import("../lib/arena-entry");
  const events: string[] = [];
  const router = fakeRouter((href) => events.push(`push:${href}`));

  await withDocument({
    documentElement: { requestFullscreen: async () => { events.push("fullscreen"); } },
  }, () => requestFullscreenThenNavigate(router, "/quiz/session-1"));

  assert.deepEqual(events, ["fullscreen", "push:/quiz/session-1"]);
  assert.deepEqual(router.calls, ["/quiz/session-1"]);
});

test("denied fullscreen does not throw and still navigates", async () => {
  const { requestFullscreenThenNavigate } = await import("../lib/arena-entry");
  const router = fakeRouter();

  await withDocument({
    documentElement: { requestFullscreen: async () => { throw new Error("denied by user"); } },
  }, () => requestFullscreenThenNavigate(router, "/arena/session-1"));

  assert.deepEqual(router.calls, ["/arena/session-1"]);
});

test("unsupported or absent fullscreen still navigates", async () => {
  const { requestFullscreenThenNavigate } = await import("../lib/arena-entry");
  const unsupported = fakeRouter();
  await withDocument({}, () => requestFullscreenThenNavigate(unsupported, "/typing/session-1"));
  assert.deepEqual(unsupported.calls, ["/typing/session-1"]);

  const absent = fakeRouter();
  await withDocument(undefined, () => requestFullscreenThenNavigate(absent, "/quiz/session-1"));
  assert.deepEqual(absent.calls, ["/quiz/session-1"]);
});

test("join requests fullscreen only after a successful, arena-eligible join", () => {
  const page = source("app/join/page.tsx");
  assert.match(page, /import \{ requestFullscreenThenNavigate \} from "@\/lib\/arena-entry";/);
  const failure = page.indexOf("if (!res.ok)");
  const guard = page.indexOf("if (!isArenaEventSlug(data.session.event.slug))");
  const fullscreen = page.indexOf("requestFullscreenThenNavigate(router, arenaPath)");
  assert.ok(failure >= 0 && guard > failure && fullscreen > guard, "fullscreen must follow success and eligibility checks");
  assert.doesNotMatch(page.slice(failure, fullscreen), /requestFullscreen/, "no fullscreen on the failure path");
  assert.match(page, /await requestFullscreenThenNavigate\(router, arenaPath\)/);
  assert.match(page, /const arenaPath = arenaPathForEvent\(data\.session\.event\.slug, data\.session\.id\);/);
  assert.doesNotMatch(page, /(document|window)\.requestFullscreen/, "no direct fullscreen calls outside the helper");
});

test("dashboard uses a real button for checked-in entry and keeps the pass-code gate", () => {
  const client = source("components/dashboard-arena-list.tsx");
  assert.match(client, /import \{ ArenaEntryButton \} from "@\/components\/arena-entry-button";/);
  assert.match(client, /<ArenaEntryButton href=\{href\}>/);
  assert.match(client, /entryHref === "\/join" \? entryHref : arenaPathForEvent\(session\.event\.slug, session\.id\) \?\? entryHref/);
  assert.match(client, /<Link href=\{href\}>/, "non-participants still navigate to the pass-code join page");
  assert.match(client, /Enter Arena/);
  assert.match(client, /Join Arena/);

  assert.equal(existsSync(new URL("../components/arena-entry-button.tsx", import.meta.url)), true);
  const component = source("components/arena-entry-button.tsx");
  assert.match(component, /<Button type="button" onClick=/, "entry is a real button, keyboard operable by default");
  assert.doesNotMatch(component, /<a\b/, "no nested anchor/button interactive elements");
  assert.match(component, /import \{ requestFullscreenThenNavigate \}/);
});

test("live arena deters inspect shortcuts without incidents or keyboard collateral", () => {
  const guard = source("components/session-guard.tsx");
  assert.match(guard, /addEventListener\("contextmenu",/);
  assert.match(guard, /addEventListener\("keydown",/);
  assert.match(guard, /removeEventListener\("contextmenu",/);
  assert.match(guard, /removeEventListener\("keydown",/);
  assert.match(guard, /function blockDevtoolsShortcut\(event: KeyboardEvent\) \{\s*if \(/, "only specific shortcuts are blocked");
  assert.match(guard, /event\.key\.toLowerCase\(\) === "f12"/);
  assert.match(guard, /event\.shiftKey/, "DevTools keys require a modifier");
  assert.match(guard, /event\.metaKey\s*&&\s*event\.altKey/);
  assert.match(guard, /preventDefault\(\)/);

  const handlers = guard.slice(guard.indexOf("function blockContextMenu"), guard.indexOf("return ("));
  assert.doesNotMatch(handlers, /report\(/, "deterrents must never report incidents");
  assert.doesNotMatch(guard, /report\("devtools"\)/);

  assert.match(guard, /report\("grace-expired"\)/);
  assert.match(guard, /report\("visibility"\)/);
  assert.match(guard, /fullscreenchange/);
  assert.match(guard, /confirmation: "EXIT"/);

  for (const path of [
    "app/arena/[sessionId]/page.tsx",
    "app/quiz/[sessionId]/page.tsx",
    "app/typing/[sessionId]/page.tsx",
  ]) {
    const page = source(path);
    assert.ok(
      page.indexOf('session.status !== "live"') >= 0 && page.indexOf('session.status !== "live"') < page.indexOf("<SessionGuard"),
      `${path} must mount SessionGuard in live mode only`,
    );
  }
});

test("leaving fullscreen is informational and never ends participation", () => {
  const guard = source("components/session-guard.tsx");
  const handler = guard.match(/function onFullscreen\(\) \{[\s\S]*?\n    \}/)?.[0];
  assert.ok(handler, "a dedicated fullscreen handler must exist");
  assert.doesNotMatch(handler, /\b(?:leave|comeBack|report|confirmExit)\(/, "fullscreen exit must not use the incident or exit paths");
  assert.doesNotMatch(handler, /setTimeout|15000|\/exit/, "fullscreen exit must not start a grace timer or call the exit API");
  assert.match(guard, /Fullscreen exited/);
  assert.match(guard, /participation continues/i);
  assert.match(guard, /Enter fullscreen/);
  assert.match(guard, /Continue in windowed mode/);
  assert.match(guard, /requestFullscreen\?\.\(\)/, "re-entry must be requested directly from the click handler");
  assert.match(guard, /keep testing in windowed mode/i, "denied or unsupported re-entry must explain windowed testing");
  assert.doesNotMatch(guard, /report\("fullscreen-exit"\)/);

  assert.match(guard, /addEventListener\("visibilitychange", onVisibility\)/);
  assert.match(guard, /addEventListener\("blur", leave\)/);
  assert.match(guard, /addEventListener\("focus", comeBack\)/);
  assert.match(guard, /confirmation: "EXIT"/);
});

test("fullscreen state is initialized when the guard mounts already fullscreen", () => {
  const guard = source("components/session-guard.tsx");
  const mountStart = guard.indexOf("const heartbeat = setInterval");
  const listener = guard.indexOf('document.addEventListener("fullscreenchange", onFullscreen)');
  assert.ok(mountStart >= 0 && listener > mountStart, "fullscreen listener must be inside the mount effect");
  const mountEffect = guard.slice(mountStart, listener);
  assert.match(mountEffect, /wasFullscreen\.current = Boolean\(document\.fullscreenElement\)/);
});
