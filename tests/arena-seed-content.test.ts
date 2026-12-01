import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ARENA_CONTENT_SLUGS, loadArenaContent } from "../lib/arena-content";

const seedSource = readFileSync(new URL("../prisma/seed.ts", import.meta.url), "utf8");

function seedFunction(name: string): string {
  const match = seedSource.match(new RegExp(`async function ${name}\\(\\)[\\s\\S]*?\\n\\}`));
  assert.ok(match, `${name} must exist in prisma/seed.ts`);
  return match[0];
}

test("seedArenaContent runs unconditionally after seedEvents with arena users still opt-in", () => {
  const main = seedFunction("main");
  const seedEventsIndex = main.indexOf("await seedEvents();");
  const seedContentIndex = main.indexOf("await seedArenaContent();");
  const arenaUsersIndex = main.indexOf('if (process.env.SEED_ARENA_USERS === "true") await seedArenaUsers();');

  assert.ok(seedEventsIndex >= 0, "main must seed events");
  assert.ok(seedContentIndex > seedEventsIndex, "content seeding must follow event seeding");
  assert.ok(arenaUsersIndex > seedContentIndex, "arena user gating must remain after content seeding");
  assert.doesNotMatch(main, /SEED_ARENA_USERS[\s\S]*seedArenaContent/);
  assert.match(
    main,
    /if \(process\.env\.SEED_ARENA_USERS === "true"\) await seedArenaUsers\(\);/,
  );
});

test("content replacement loads only canonical slugs and deletes only their content rows", () => {
  assert.match(seedSource, /import\s*\{[\s\S]*?loadArenaContent[\s\S]*?\}\s*from\s*"\.\.\/lib\/arena-content"/);
  assert.match(seedSource, /import\s*\{[\s\S]*?ARENA_CONTENT_SLUGS[\s\S]*?\}\s*from\s*"\.\.\/lib\/arena-content"/);

  const body = seedFunction("seedArenaContent");
  assert.match(body, /for \(const slug of ARENA_CONTENT_SLUGS\)/);
  assert.match(body, /loadArenaContent\(slug\)/);
  assert.match(body, /prisma\.event\.findUnique\(\{\s*where:\s*\{\s*slug\s*\}\s*\}\)/);
  assert.doesNotMatch(body, /CONFIRMED_EVENTS|ARENA_SEED_EVENT_SLUGS/);

  for (const model of ["testCase", "quizQuestion", "typingPassage"]) {
    assert.match(body, new RegExp(`prisma\\.${model}\\.deleteMany\\(`), `${model} rows must be replaced`);
  }
  assert.match(body, /challenge:\s*\{\s*eventId:\s*event\.id/);
  assert.match(body, /eventId:\s*event\.id/g);
  assert.doesNotMatch(body, /deleteMany\(\{\s*\}\)|deleteMany\(\)/);

  assert.equal((body.match(/prisma\.challenge\.deleteMany/g) ?? []).length, 1);
  assert.match(body, /prisma\.challenge\.deleteMany\(\{\s*where:\s*\{\s*eventId:\s*event\.id,\s*submissions:\s*\{\s*none:\s*\{\s*\}\s*\}\s*\},?\s*\}\)/);

  for (const model of [
    "event",
    "session",
    "sessionParticipant",
    "submission",
    "result",
    "user",
    "account",
    "playerProfile",
    "eventRegistration",
  ]) {
    assert.doesNotMatch(
      body,
      new RegExp(`prisma\\.${model}\\.(delete|deleteMany|updateMany)\\b`),
      `${model} rows must be preserved`,
    );
  }
});

test("test cases are deleted only for challenges with no submissions", () => {
  const body = seedFunction("seedArenaContent");

  assert.equal((body.match(/prisma\.testCase\.deleteMany/g) ?? []).length, 1);
  assert.match(
    body,
    /prisma\.testCase\.deleteMany\(\{\s*where:\s*\{\s*challenge:\s*\{\s*eventId:\s*event\.id,\s*submissions:\s*\{\s*none:\s*\{\s*\}\s*\}\s*\}\s*,?\s*\}\s*,?\s*\}\)/,
    "test-case deletion must target only challenges with no submissions",
  );
  assert.doesNotMatch(
    body,
    /prisma\.testCase\.deleteMany\(\{\s*where:\s*\{\s*challenge:\s*\{\s*eventId:\s*event\.id\s*\}\s*\}\s*\}\)/,
    "test-case deletion must not be scoped to the whole event",
  );
});

test("fixture ids, marks and nested test cases are written to existing models", () => {
  const body = seedFunction("seedArenaContent");
  assert.match(body, /prisma\.challenge\.upsert/);
  assert.match(body, /where:\s*\{\s*id:\s*challenge\.id\s*\}/);
  assert.match(body, /type:\s*challenge\.type/);
  assert.match(body, /points:\s*challenge\.points/);
  assert.match(body, /languageConfig:\s*challenge\.languageConfig/);
  assert.match(body, /content:\s*challenge\.content/);
  assert.match(body, /seed:\$\{slug\}:testcase:\$\{/);
  assert.match(body, /kind:\s*testCase\.kind/);
  assert.match(body, /input:\s*testCase\.input/);
  assert.match(body, /expectedOutput:\s*testCase\.expectedOutput/);
  assert.match(body, /weight:\s*testCase\.weight/);

  assert.match(body, /prisma\.quizQuestion\.upsert/);
  assert.match(body, /where:\s*\{\s*id:\s*question\.id\s*\}/);
  assert.match(body, /options:\s*question\.options/);
  assert.match(body, /correctOption:\s*question\.correctOption/);
  assert.match(body, /points:\s*question\.points/);

  assert.match(body, /prisma\.typingPassage\.upsert/);
  assert.match(body, /where:\s*\{\s*id:\s*passage\.id\s*\}/);
  assert.match(body, /text:\s*passage\.text/);
  assert.doesNotMatch(body, /typingMarks/);

  for (const slug of ARENA_CONTENT_SLUGS) {
    const content = loadArenaContent(slug);
    for (const challenge of content.challenges ?? []) {
      assert.match(challenge.id, new RegExp(`^seed:${slug}:challenge:\\d+$`));
      assert.ok(challenge.testCases.some((testCase) => testCase.kind === "hidden"));
    }
    for (const question of content.questions ?? []) {
      assert.match(question.id, new RegExp(`^seed:${slug}:question:\\d+$`));
    }
    for (const passage of content.passages ?? []) {
      assert.match(passage.id, new RegExp(`^seed:${slug}:passage:\\d+$`));
    }
  }
});

test("fixed scoring settings are upserted without exposing hidden answers", () => {
  const body = seedFunction("seedArenaContent");
  assert.match(body, /prisma\.scoringConfig\.upsert/);
  assert.match(body, /where:\s*\{\s*eventId:\s*event\.id\s*\}/);
  assert.match(body, /partialCreditMode:\s*"ratio"/);
  assert.match(body, /penaltyPerFailure:\s*2/);
  assert.match(body, /quizNegativeMarking:\s*0/);
  assert.match(body, /leaderboardVisible:\s*true/);
  assert.doesNotMatch(body, /typingWeights|typingMarks/);
  assert.doesNotMatch(seedSource, /console\.(log|info|warn|error)\([^\n]*(correctOption|expectedOutput|testCase)/);
});
