import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { arenaPathForEvent, isArenaEventSlug } from "../lib/arena-routing";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const ARENA_SLUGS = ["code-rush", "bug-hunt", "tech-quiz-arena", "keyboard-ninjas"];

test("arena slugs map to canonical session paths", () => {
  assert.equal(arenaPathForEvent("code-rush", "session-1"), "/arena/session-1");
  assert.equal(arenaPathForEvent("bug-hunt", "session-1"), "/arena/session-1");
  assert.equal(arenaPathForEvent("tech-quiz-arena", "session-1"), "/quiz/session-1");
  assert.equal(arenaPathForEvent("keyboard-ninjas", "session-1"), "/typing/session-1");
});

test("unknown or non-arena slugs have no arena path", () => {
  for (const slug of ["ui-battle", "lackathon", "does-not-exist", "", "toString"]) {
    assert.equal(arenaPathForEvent(slug, "session-1"), null, `slug ${slug} must not route`);
    assert.equal(isArenaEventSlug(slug), false, `slug ${slug} must not be an arena slug`);
  }
});

test("only the four arena slugs are recognized", () => {
  for (const slug of ARENA_SLUGS) {
    assert.equal(isArenaEventSlug(slug), true, `slug ${slug} must be recognized`);
  }
});

test("join entry routes through the helper and keeps the generic fallback", () => {
  const page = source("app/join/page.tsx");
  assert.match(page, /import \{[^}]*arenaPathForEvent[^}]*\} from "@\/lib\/arena-routing";/);
  assert.match(page, /const arenaPath = arenaPathForEvent\(data\.session\.event\.slug, data\.session\.id\);/);
  assert.match(
    page,
    /if \(arenaPath\) \{\s*await requestFullscreenThenNavigate\(router, arenaPath\);\s*\} else \{\s*await requestFullscreenThenNavigate\(router, `\/arena\/\$\{data\.session\.id\}`\);\s*\}/,
    "known events use the canonical path; helper requests fullscreen before both arena navigations",
  );
});

test("dashboard entry routes through the helper without removing the join gate", () => {
  const client = source("components/dashboard-arena-list.tsx");
  assert.match(client, /import \{[^}]*arenaPathForEvent[^}]*\} from "@\/lib\/arena-routing";/);
  assert.match(client, /arenaPathForEvent\(session\.event\.slug, session\.id\)/);
  assert.ok(
    client.includes('session.hasParticipant ? `/arena/${session.id}` : "/join"'),
    "participant gate must still send non-participants to the pass-code join page",
  );
  assert.match(client, /entryHref === "\/join" \? entryHref : arenaPathForEvent\(session\.event\.slug, session\.id\) \?\? entryHref/);
});

test("arena page redirects mismatched and unsupported slugs after session load", () => {
  const page = source("app/arena/[sessionId]/page.tsx");
  assert.match(page, /import \{[^}]*arenaPathForEvent[^}]*\} from "@\/lib\/arena-routing";/);
  assert.match(page, /const canonicalPath = arenaPathForEvent\(session\.event\.slug, sessionId\);/);
  assert.match(page, /if \(canonicalPath !== `\/arena\/\$\{sessionId\}`\) \{\s*redirect\(canonicalPath \?\? "\/join"\);\s*\}/);
  assert.ok(page.indexOf('if (!current) redirect("/login")') < page.indexOf("const canonicalPath = arenaPathForEvent"));
  assert.ok(page.indexOf('if (!session) redirect("/join")') < page.indexOf("const canonicalPath = arenaPathForEvent"));
  assert.ok(page.indexOf("const canonicalPath = arenaPathForEvent") < page.indexOf("const participant = await prisma.sessionParticipant.findUnique"));
  assert.ok(page.indexOf("if (!canParticipantAct(participant.status))") > page.indexOf("const canonicalPath = arenaPathForEvent"));
});

test("quiz page redirects mismatched and unsupported slugs after session load", () => {
  const page = source("app/quiz/[sessionId]/page.tsx");
  assert.match(page, /import \{[^}]*arenaPathForEvent[^}]*\} from "@\/lib\/arena-routing";/);
  assert.match(page, /const canonicalPath = arenaPathForEvent\(session\.event\.slug, sessionId\);/);
  assert.match(page, /if \(canonicalPath !== `\/quiz\/\$\{sessionId\}`\) \{\s*redirect\(canonicalPath \?\? "\/join"\);\s*\}/);
  assert.ok(page.indexOf('if (!current) redirect("/login")') < page.indexOf("const canonicalPath = arenaPathForEvent"));
  assert.ok(page.indexOf('if (!session) redirect("/join")') < page.indexOf("const canonicalPath = arenaPathForEvent"));
  assert.ok(page.indexOf("const canonicalPath = arenaPathForEvent") < page.indexOf("const participant = await prisma.sessionParticipant.findUnique"));
  assert.ok(page.indexOf('session.status !== "live"') > page.indexOf("const canonicalPath = arenaPathForEvent"));
});

test("typing page redirects mismatched and unsupported slugs after session load", () => {
  const page = source("app/typing/[sessionId]/page.tsx");
  assert.match(page, /import \{[^}]*arenaPathForEvent[^}]*\} from "@\/lib\/arena-routing";/);
  assert.match(page, /const canonicalPath = arenaPathForEvent\(session\.event\.slug, sessionId\);/);
  assert.match(page, /if \(canonicalPath !== `\/typing\/\$\{sessionId\}`\) \{\s*redirect\(canonicalPath \?\? "\/join"\);\s*\}/);
  assert.ok(page.indexOf('if (!current) redirect("/login")') < page.indexOf("const canonicalPath = arenaPathForEvent"));
  assert.ok(page.indexOf('if (!session) redirect("/join")') < page.indexOf("const canonicalPath = arenaPathForEvent"));
  assert.ok(page.indexOf("const canonicalPath = arenaPathForEvent") < page.indexOf("const participant = await prisma.sessionParticipant.findUnique"));
  assert.ok(page.indexOf('session.status !== "live"') > page.indexOf("const canonicalPath = arenaPathForEvent"));
});
