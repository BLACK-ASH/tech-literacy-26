import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  DEFAULT_SCORING_FORM_VALUES,
  scoringFormValues,
  parseQuizFormFields,
  parseChallengeTestCases,
  testCasesForReplace,
} from "../lib/admin-challenge-form";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const page = read("../app/admin/challenges/page.tsx");
const actions = read("../app/admin/actions.ts");

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

function tableFor(label: string) {
  const start = page.indexOf(`<Card aria-label="${label}"`);
  assert.ok(start >= 0, `${label} panel exists`);
  const tableStart = page.indexOf("<table", start);
  const tableEnd = page.indexOf("</table>", tableStart);
  assert.ok(tableStart > start && tableEnd > tableStart, `${label} has a table`);
  return page.slice(tableStart, tableEnd);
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

test("challenges page awaits searchParams and fetches the selected event config", () => {
  assert.match(page, /Promise<\{[^}]*string \| string\[\] \| undefined[^}]*\}>/);
  assert.match(page, /await searchParams/);
  assert.match(page, /firstParam\(query\.eventId\)/);
  assert.match(
    page,
    /prisma\.scoringConfig\.findUnique\(\{\s*where:\s*\{\s*eventId\s*\}\s*\}\)/,
  );
  assert.match(page, /scoringFormValues\(scoringConfig\)/);
  for (const name of ["partialCreditMode", "penaltyPerFailure", "quizNegativeMarking", "timeTieBreak"]) {
    assert.match(page, new RegExp(`name="${name}"`), `${name} scoring control`);
  }
  assert.match(page, /<select name="partialCreditMode"/, "partial credit mode is a select");
  assert.match(page, /<select name="timeTieBreak"/, "time tie break is a select");
  assert.match(page, /type="checkbox" name="leaderboardVisible"/, "leaderboard visibility is a checkbox");
  assert.match(page, /defaultValue=\{scoring\.partialCreditMode\}/);
  assert.match(page, /defaultValue=\{scoring\.penaltyPerFailure\}/);
  assert.match(page, /defaultValue=\{scoring\.timeTieBreak\}/);
  assert.match(page, /defaultChecked=\{scoring\.leaderboardVisible\}/);
});

test("challenges, quiz questions and typing passages have separate headed tables", () => {
  const tables = [
    ["Challenge list", ["Challenge", "Event", "Type", "Points", "Actions"]],
    ["Quiz question list", ["Question", "Event", "Points", "Actions"]],
    ["Typing passage list", ["Passage", "Event", "Order", "Actions"]],
  ] as const;
  for (const [label, headers] of tables) {
    const table = tableFor(label);
    assert.match(table, /<thead>/, `${label} has a header row`);
    for (const header of headers) {
      assert.match(table, new RegExp(`<th[^>]*>${header}</th>`), `${label} ${header} column`);
    }
    assert.match(table, />Edit</, `${label} rows have an edit link`);
    assert.doesNotMatch(table, /<form\b|action=\{(?:create|update|delete)/, `${label} rows are read-only`);
  }
  assert.equal(page.match(/<table\b/g)?.length, 3, "exactly three separate lists");
});

test("create, edit and delete forms live in explicit panels outside the tables", () => {
  const panels = [
    ["Create challenge", [/action=\{createChallengeAction\}/]],
    ["Edit challenge", [/action=\{updateChallengeAction\}/, /action=\{deleteChallengeAction\}/]],
    ["Create quiz question", [/action=\{createQuizQuestionAction\}/]],
    ["Edit quiz question", [/action=\{updateQuizQuestionAction\}/, /action=\{deleteQuizQuestionAction\}/]],
    ["Create typing passage", [/action=\{createTypingPassageAction\}/]],
    ["Edit typing passage", [/action=\{updateTypingPassageAction\}/, /action=\{deleteTypingPassageAction\}/]],
  ] as const;
  const firstTable = page.indexOf("<table");
  for (const [label, markers] of panels) {
    const panel = page.match(
      new RegExp(`<Card aria-label="${label}"[^>]*>([\\s\\S]*?)<\\/Card>`),
    );
    assert.ok(panel, `${label} panel exists`);
    for (const marker of markers) assert.match(panel[1], marker, `${label} contains ${marker}`);
    if (label.startsWith("Edit")) {
      assert.ok(page.indexOf(`<Card aria-label="${label}">`) < firstTable, `${label} is outside tables`);
    }
  }
  for (const param of ["editChallenge", "editQuestion", "editPassage"]) {
    assert.match(page, new RegExp(`query\\.${param}`), `${param} selection is read from the query`);
  }
});

test("structured fields are primary with raw JSON in a labeled advanced fallback", () => {
  for (const name of [
    "title",
    "type",
    "difficulty",
    "points",
    "order",
    "description",
    "text",
    "correctOption",
  ]) {
    assert.match(page, new RegExp(`name="${name}"`), `${name} structured input`);
  }
  for (const row of ["testKind", "testInput", "testExpected", "option"]) {
    assert.ok(page.includes(`name={\`${row}\${row}\`}`), `${row} structured row inputs`);
  }
  assert.match(page, /<select name="type"/, "challenge type is a select");
  assert.match(page, /<select name="difficulty"/, "challenge difficulty is a select");
  assert.match(page, /<details[^>]*>[\s\S]*?Advanced[\s\S]*?name="testCases"/, "test case JSON is an advanced fallback");
  assert.match(page, /<details[^>]*>[\s\S]*?Advanced[\s\S]*?name="options"/, "options JSON is an advanced fallback");
  assert.match(page, /<form method="get"/, "event selection reloads the scoring config");
});

test("update actions validate, audit and revalidate without bulk mutations", () => {
  for (const name of ["updateChallengeAction", "updateQuizQuestionAction", "updateTypingPassageAction"]) {
    assert.match(actions, new RegExp(`export async function ${name}\\(`), `${name} exists`);
  }
  for (const model of ["challenge", "quizQuestion", "typingPassage"]) {
    assert.match(actions, new RegExp(`\\b${model}\\.update\\(`), `${model} update`);
    assert.match(actions, new RegExp(`"${model}\\.update"`), `${model} audit`);
  }
  assert.doesNotMatch(actions, /prisma\.(challenge|quizQuestion|typingPassage)\.deleteMany|createMany/);
  assert.match(actions, /parseChallengeTestCases\(formData\)/);
  assert.match(actions, /parseQuizFormFields\(formData\)/);
});

test("no event create/delete markers and bulk import API remains intact", () => {
  assert.doesNotMatch(
    page,
    /createEventAction|deleteEventAction|prisma\.event\.(create|delete)|Create Event|Delete Event/,
  );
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

test("quiz edit renders one row per stored option with collision-free values", () => {
  assert.ok(page.includes("name={`option${index + 1}`}"), "edit rows are generated per stored option");
  assert.ok(page.includes("value={`option:${index}`}"), "correct option values are index-based");
  assert.ok(page.includes("value={`raw:${currentCorrect}`}"), "custom correct option uses a raw sentinel");
  assert.match(page, /name="replaceTestCases"/, "challenge edit submits an explicit replace marker");
  assert.match(actions, /testCasesForReplace\(formData\)/, "update action reads the replace marker");
  assert.match(actions, /if \(testCases !== null\)/, "explicit empty replaces instead of skipping");
});
