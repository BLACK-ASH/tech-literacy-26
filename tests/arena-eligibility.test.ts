import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { isArenaEventSlug } from "../lib/arena-routing";
import { adminNavItems } from "../lib/admin-navigation";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const ARENA_SLUGS = ["code-rush", "bug-hunt", "tech-quiz-arena", "keyboard-ninjas"];
const NON_ARENA_SLUGS = ["ui-battle", "lackathon", "unknown-event"];

test("only the four arena slugs are eligible for sessions", () => {
  for (const slug of ARENA_SLUGS) assert.equal(isArenaEventSlug(slug), true, `${slug} is eligible`);
  for (const slug of NON_ARENA_SLUGS) assert.equal(isArenaEventSlug(slug), false, `${slug} is not eligible`);
});

test("admin session-create form offers only arena events", () => {
  const page = source("app/admin/sessions/page.tsx");
  assert.match(page, /import \{ isArenaEventSlug \} from "@\/lib\/arena-routing";/);
  assert.match(page, /events\.filter\(\(event\) => isArenaEventSlug\(event\.slug\)\)/);
  assert.doesNotMatch(page, /events\.map\(/, "unfiltered events must not be offered");
});

test("server session action rejects non-arena events before creating a session", () => {
  const actions = source("app/admin/actions.ts");
  assert.match(actions, /import \{ isArenaEventSlug \} from "@\/lib\/arena-routing";/);
  const start = actions.indexOf("export async function createSessionAction");
  assert.ok(start >= 0, "createSessionAction exists");
  const create = actions.slice(start, actions.indexOf("export async function startSessionAction"));
  assert.match(create, /if \(!isArenaEventSlug\(event\.slug\)\)/);
  assert.match(create, /throw new Error\("[^"]*arena[^"]*"\)/i, "clear arena-only error");
  assert.ok(create.indexOf("isArenaEventSlug") < create.indexOf("prisma.session.create"));
});

test("admin sessions API POST rejects non-arena events without changing GET", () => {
  const route = source("app/api/admin/sessions/route.ts");
  assert.match(route, /import \{ isArenaEventSlug \} from "@\/lib\/arena-routing";/);
  const get = route.slice(route.indexOf("export async function GET"), route.indexOf("export async function POST"));
  assert.doesNotMatch(get, /isArenaEventSlug/, "GET stays unchanged");
  assert.match(
    route,
    /if \(!isArenaEventSlug\(event\.slug\)\) return NextResponse\.json\(\{ error: "[^"]*arena[^"]*" \}, \{ status: 400 \}\);/i,
  );
  assert.ok(route.indexOf("isArenaEventSlug(event.slug)") < route.indexOf("prisma.session.create"));
});

test("join refuses non-arena sessions before navigating to an arena", () => {
  const page = source("app/join/page.tsx");
  assert.match(page, /isArenaEventSlug/);
  const guard = page.indexOf("isArenaEventSlug(data.session.event.slug)");
  const navigation = page.indexOf("const arenaPath = arenaPathForEvent");
  assert.ok(guard >= 0 && navigation > guard, "eligibility is checked before arena navigation");
  assert.match(page, /if \(!isArenaEventSlug\(data\.session\.event\.slug\)\) \{[\s\S]*?setError\([\s\S]*?return;/);
});

test("dashboard offers no arena entry for non-arena sessions", () => {
  const page = source("app/dashboard/page.tsx");
  assert.match(page, /isArenaEventSlug/);
  assert.match(page, /activeSessions\.filter\(\(session\) => isArenaEventSlug\(session\.event\.slug\)\)/);
  assert.doesNotMatch(page, /activeSessions\.map\(/, "unfiltered sessions must not be rendered");
});

test("no Challenges authoring page or navigation item remains", () => {
  assert.equal(existsSync(new URL("../app/admin/challenges/page.tsx", import.meta.url)), false);
  assert.equal(adminNavItems.some((item) => String(item.href) === "/admin/challenges"), false);
  assert.doesNotMatch(source("lib/admin-navigation.ts"), /Challenges/);
});
