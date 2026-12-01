import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import { ARENA_CONTENT_SLUGS, loadArenaContent } from "../lib/arena-content";

const EXPECTED_SLUGS = ["code-rush", "bug-hunt", "tech-quiz-arena", "keyboard-ninjas"];
const EXPECTED_SCORING = {
  partialCreditMode: "ratio",
  penaltyPerFailure: 2,
  quizNegativeMarking: 0,
  leaderboardVisible: true,
};

test("four canonical arena slugs load validated content", () => {
  assert.deepEqual(ARENA_CONTENT_SLUGS, EXPECTED_SLUGS);
  assert.deepEqual(
    EXPECTED_SLUGS.map((slug) => loadArenaContent(slug).mode),
    ["code", "code", "quiz", "typing"],
  );
  for (const slug of EXPECTED_SLUGS) {
    const content = loadArenaContent(slug);
    assert.equal(content.slug, slug);
    assert.deepEqual(content.scoring, EXPECTED_SCORING);
  }
});

test("invalid and missing slugs throw", () => {
  for (const slug of ["ui-battle", "lackathon", "does-not-exist", "../package", ""]) {
    assert.throws(() => loadArenaContent(slug), `slug ${slug} must be rejected`);
  }
});

test("code and bug-hunt fixtures carry marks and marked hidden tests", () => {
  for (const slug of ["code-rush", "bug-hunt"]) {
    const content = loadArenaContent(slug);
    assert.equal(content.mode, "code");
    assert.ok(content.challenges && content.challenges.length > 0);
    assert.ok(content.challenges!.every((challenge) => Number.isInteger(challenge.points) && challenge.points > 0));
    const cases = content.challenges!.flatMap((challenge) => challenge.testCases);
    assert.ok(cases.length > 0);
    assert.ok(cases.some((testCase) => testCase.kind === "hidden"));
    assert.ok(cases.some((testCase) => testCase.kind !== "hidden"));
  }
});

test("quiz fixtures carry marks, options and a valid correct option", () => {
  const content = loadArenaContent("tech-quiz-arena");
  assert.equal(content.mode, "quiz");
  assert.ok(content.questions && content.questions.length > 0);
  for (const question of content.questions!) {
    assert.ok(Number.isInteger(question.points) && question.points > 0);
    assert.ok(question.options.length >= 2);
    assert.ok(question.options.includes(question.correctOption));
  }
});

test("typing fixtures carry ordered passages without marks", () => {
  const content = loadArenaContent("keyboard-ninjas");
  assert.equal(content.mode, "typing");
  assert.ok(content.passages && content.passages.length > 0);
  assert.equal(content.passages!.length, 6, "three rounds require two passages per round");
  assert.ok(content.passages!.every((passage) => passage.text.length > 0));
  assert.deepEqual(
    content.passages!.map((passage) => passage.order),
    [0, 1, 1000, 1001, 2000, 2001],
  );
});

test("fixture directory contains only the four deterministic JSON files", () => {
  const files = readdirSync(new URL("../prisma/arena-content/", import.meta.url)).sort();
  assert.deepEqual(files, EXPECTED_SLUGS.map((slug) => `${slug}.json`).sort());
  for (const slug of EXPECTED_SLUGS) {
    assert.deepEqual(loadArenaContent(slug), loadArenaContent(slug));
  }
});
