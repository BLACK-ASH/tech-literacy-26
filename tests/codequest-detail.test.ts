import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("codequest detail route uses its own shell", () => {
  const route = readFileSync("app/events/[slug]/page.tsx", "utf8");
  assert.match(route, /case "codequest":/);
  assert.match(route, /return <CodequestDetail data=\{data\} \/>/);
});

test("codequest detail shell keeps registration, roster, announcements and identity", () => {
  const shell = readFileSync("components/event-details/codequest-detail.tsx", "utf8");
  for (const pattern of [
    /<EventRegistration\s/,
    /Login to register/,
    /<EventRoster\s+players=\{registeredPlayers\}/,
    /detail-announcements/,
    /href="\/events"/,
    /Back to events/,
    /\/dashboard\/teams/,
    /getEventDesign\("codequest"\)/,
    /<CodequestArt\s+variant="detail"\s*\/>/,
    /formatEventDuration\(event\)/,
  ]) {
    assert.match(shell, pattern);
  }
  assert.doesNotMatch(shell, /formatDuration\(/);
});
