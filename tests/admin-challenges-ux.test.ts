import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import {
  DEFAULT_SCORING_FORM_VALUES,
  scoringFormValues,
  parseQuizFormFields,
  parseChallengeTestCases,
  testCasesForReplace,
} from "../lib/admin-challenge-form";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const actions = read("../app/admin/actions.ts");

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

test("scoring form uses safe defaults when the event has no config", () => {
  assert.deepEqual(DEFAULT_SCORING_FORM_VALUES, {
    partialCreditMode: "ratio",
    penaltyPerFailure: 2,
    quizNegativeMarking: 0,
    timeTieBreak: "asc",
    leaderboardVisible: false,
  });
  assert.deepEqual(scoringFormValues(null), DEFAULT_SCORING_FORM_VALUES);
  assert.deepEqual(scoringFormValues(undefined), DEFAULT_SCORING_FORM_VALUES);
});

test("scoring form preloads the selected event's existing values", () => {
  assert.deepEqual(
    scoringFormValues({
      eventId: "event-1",
      partialCreditMode: "all-or-nothing",
      penaltyPerFailure: 5,
      quizNegativeMarking: -1,
      typingWeights: { accuracy: 1 },
      timeTieBreak: "desc",
      leaderboardVisible: true,
    }),
    {
      partialCreditMode: "all-or-nothing",
      penaltyPerFailure: 5,
      quizNegativeMarking: -1,
      timeTieBreak: "desc",
      leaderboardVisible: true,
    },
  );
  assert.deepEqual(
    scoringFormValues({
      partialCreditMode: "unknown",
      penaltyPerFailure: -2,
      quizNegativeMarking: 3,
      timeTieBreak: "sideways",
    }),
    DEFAULT_SCORING_FORM_VALUES,
  );
});

test("structured quiz options are primary with JSON/newline as fallback", () => {
  assert.deepEqual(
    parseQuizFormFields(
      form({
        option1: "One",
        option2: "Two",
        option3: "Three",
        option4: "Four",
        correctOption: "B",
        options: JSON.stringify(["ignored"]),
      }),
    ),
    { options: ["One", "Two", "Three", "Four"], correctOption: "Two" },
  );
  assert.deepEqual(
    parseQuizFormFields(form({ options: '["Alpha","Beta"]', correctOption: "Beta" })),
    { options: ["Alpha", "Beta"], correctOption: "Beta" },
  );
  assert.deepEqual(
    parseQuizFormFields(
      form({ option1: "", option2: "", options: "First\nSecond", correctOption: "Second" }),
    ),
    { options: ["First", "Second"], correctOption: "Second" },
  );
});

test("structured challenge test cases win over the JSON fallback", () => {
  assert.deepEqual(
    parseChallengeTestCases(
      form({
        testKind1: "public",
        testInput1: "1 2",
        testExpected1: "3",
        testKind2: "hidden",
        testInput2: "2 3",
        testExpected2: "5",
        testCases: JSON.stringify([{ kind: "json", input: "9", expectedOutput: "9" }]),
      }),
    ),
    [
      { kind: "public", input: "1 2", expectedOutput: "3", weight: 1, order: 0 },
      { kind: "hidden", input: "2 3", expectedOutput: "5", weight: 1, order: 1 },
    ],
  );
  assert.deepEqual(
    parseChallengeTestCases(form({ testCases: JSON.stringify([{ input: "4" }]) })),
    [{ kind: "public", input: "4", expectedOutput: "", weight: 1, order: 0 }],
  );
  assert.deepEqual(parseChallengeTestCases(form({})), []);
  assert.throws(
    () => parseChallengeTestCases(form({ testCases: '{"kind":"public"}' })),
    /testCases must be JSON array/,
  );
});

test("owner-facing Challenges page is removed", () => {
  assert.equal(existsSync(new URL("../app/admin/challenges/page.tsx", import.meta.url)), false);
});

test("backend authoring actions remain in place without bulk mutations", () => {
  for (const name of [
    "createChallengeAction",
    "updateChallengeAction",
    "deleteChallengeAction",
    "createQuizQuestionAction",
    "updateQuizQuestionAction",
    "deleteQuizQuestionAction",
    "createTypingPassageAction",
    "updateTypingPassageAction",
    "deleteTypingPassageAction",
    "upsertScoringConfigAction",
  ]) {
    assert.match(actions, new RegExp(`export async function ${name}\\(`), `${name} exists`);
  }
  for (const model of ["challenge", "quizQuestion", "typingPassage"]) {
    assert.match(actions, new RegExp(`\\b${model}\\.update\\(`), `${model} update`);
    assert.match(actions, new RegExp(`"${model}\\.update"`), `${model} audit`);
  }
  assert.doesNotMatch(actions, /prisma\.(challenge|quizQuestion|typingPassage)\.deleteMany|createMany/);
  assert.match(actions, /parseChallengeTestCases\(formData\)/);
  assert.match(actions, /parseQuizFormFields\(formData\)/);
  assert.match(actions, /testCasesForReplace\(formData\)/);
  assert.match(actions, /if \(testCases !== null\)/, "explicit empty replaces instead of skipping");
});

test("no event create/delete markers and bulk import API remains intact", () => {
  assert.doesNotMatch(actions, /prisma\.event\.(create|delete)\b/);
  const bulkImport = read("../app/api/admin/bulk-import/route.ts");
  assert.match(bulkImport, /challenge\.create/);
  assert.match(bulkImport, /quizQuestion\.create/);
  assert.match(bulkImport, /typingPassage\.create/);
});

test("runtime: five structured quiz options keep the exact fifth correct option", () => {
  const data = form({
    option1: "Alpha",
    option2: "Bravo",
    option3: "Charlie",
    option4: "Delta",
    option5: "Echo",
    correctOption: "option:4",
    options: JSON.stringify(["legacy"]),
  });
  assert.deepEqual(parseQuizFormFields(data), {
    options: ["Alpha", "Bravo", "Charlie", "Delta", "Echo"],
    correctOption: "Echo",
  });
});

test("runtime: raw sentinel preserves an A-D correct option that is not option text", () => {
  assert.deepEqual(
    parseQuizFormFields(form({ option1: "Alpha", option2: "Bravo", correctOption: "raw:A" })),
    { options: ["Alpha", "Bravo"], correctOption: "A" },
  );
  assert.equal(
    parseQuizFormFields(form({ option1: "Alpha", correctOption: "raw:raw:A" })).correctOption,
    "raw:A",
  );
});

test("runtime: replace marker distinguishes submitted-empty from absent test cases", () => {
  assert.equal(testCasesForReplace(form({})), null, "no marker preserves existing cases");
  assert.deepEqual(testCasesForReplace(form({ replaceTestCases: "on" })), [], "explicit empty replaces with none");
  assert.deepEqual(
    testCasesForReplace(
      form({
        replaceTestCases: "on",
        testKind1: "public",
        testInput1: "1",
        testExpected1: "2",
        testCases: JSON.stringify([{ input: "ignored" }]),
      }),
    ),
    [{ kind: "public", input: "1", expectedOutput: "2", weight: 1, order: 0 }],
    "structured rows still win when replacement is requested",
  );
});
