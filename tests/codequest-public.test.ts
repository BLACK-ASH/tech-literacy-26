import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const pageSource = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const indexSource = readFileSync(new URL("../components/public/events-index.tsx", import.meta.url), "utf8");

test("codequest sits between lackathon and the registration-free fun section", () => {
  const codequest = pageSource.indexOf("<CodequestSection");
  const lackathon = pageSource.indexOf("<LackathonSection");
  const fun = pageSource.indexOf("<FunEventsSection");

  assert.ok(codequest > lackathon, "CodequestSection must follow LackathonSection");
  assert.ok(codequest < fun, "CodequestSection must precede FunEventsSection");
});

test("events index advertises seven events and registers codequest art", () => {
  assert.ok(indexSource.includes("SEVEN CHALLENGES / ONE DAY"));
  assert.ok(indexSource.includes("01 — 07"));
  assert.ok(indexSource.includes("codequest: CodequestArt"));
});
