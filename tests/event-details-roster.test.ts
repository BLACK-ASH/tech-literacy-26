import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const SOURCE_PATH = "lib/event-page-data.ts";
const SENSITIVE_FIELDS = ["fullName", "email", "rollNumber", "userId", "status", "registeredAt"];

function source() {
  return readFileSync(SOURCE_PATH, "utf8");
}

test("event detail data exposes a narrow registeredPlayers contract", () => {
  const text = source();
  assert.match(
    text,
    /registeredPlayers:\s*\{\s*id:\s*string;\s*playerName:\s*string\s*\}\[\]/,
    "EventDetailData must declare only id and playerName for roster entries",
  );
  assert.match(
    text,
    /registeredPlayers:\s*eventRosterLabels\(/,
    "getEventDetailData must build the public roster with team-aware labels",
  );
});

test("roster query selects only the player display name", () => {
  const text = source();
  const query =
    text.match(/const registrations = await prisma\.eventRegistration[\s\S]*?\.catch\(\(\) => \[\]\);/)?.[0] ?? "";

  assert.ok(query, "expected an eventRegistration.findMany roster query");
  assert.match(query, /status:\s*"active"/, "roster must use active registrations");
  assert.match(query, /eventId:\s*event\.id/, "roster must be scoped to the current event");
  assert.match(query, /select:\s*\{[\s\S]*?player:\s*\{\s*select:\s*\{\s*playerName:\s*true\s*\}\s*\}/);

  const playerSelect = query.match(/player:\s*\{\s*select:\s*\{[\s\S]*?\}\s*\}/)?.[0] ?? "";
  for (const field of SENSITIVE_FIELDS) {
    assert.ok(!playerSelect.includes(field), `roster select must not expose ${field}`);
  }
});
