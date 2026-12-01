import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const SHELLS = [
  "components/event-details/code-rush-detail.tsx",
  "components/event-details/bug-hunt-detail.tsx",
  "components/event-details/quiz-arena-detail.tsx",
  "components/event-details/keyboard-ninjas-detail.tsx",
  "components/event-details/ui-battle-detail.tsx",
  "components/event-details/lackathon-detail.tsx",
  "components/event-details/codequest-detail.tsx",
  "components/event-details/event-detail-fallback.tsx",
];

test("every event detail shell renders the shared article and public roster", () => {
  for (const path of SHELLS) {
    const source = readFileSync(path, "utf8");

    assert.match(source, /import \{ EventDetailSections \}/, `${path} must import the article renderer`);
    assert.match(source, /import \{ EventRoster \}/, `${path} must import the roster`);
    assert.match(source, /eventDetailsContent/, `${path} must use grounded content`);
    assert.match(source, /<EventDetailSections\s+sections=/, `${path} must render the article`);
    assert.match(source, /<EventRoster\s+players=\{registeredPlayers\}/, `${path} must render the public roster`);
    assert.match(source, /registeredPlayers/, `${path} must receive the roster data`);
  }
});

test("event detail shells preserve identity, registration controls and announcements", () => {
  for (const path of SHELLS.slice(0, 7)) {
    const source = readFileSync(path, "utf8");

    assert.match(source, /getEventDesign\(/, `${path} must keep its event accent`);
    assert.match(source, /variant="detail"/, `${path} must keep its detail artwork`);
    assert.match(source, /<EventRegistration\s|<TeamEventPanel\s/, `${path} must keep registration controls`);
    if (/<EventRegistration\s/.test(source)) {
      assert.match(source, /Login to register/, `${path} must keep the login CTA`);
    } else {
      assert.match(source, /TeamEventPanel/, `${path} must keep team registration controls`);
    }
    assert.match(source, /detail-announcements/, `${path} must keep announcements`);
    assert.ok(!source.includes("instructionSteps("), `${path} must drop the condensed instruction panel`);
  }

  const fallback = readFileSync(SHELLS[7], "utf8");
  assert.match(fallback, /<EventRegistration\s|<TeamEventPanel\s/, "fallback must keep registration controls");
  assert.match(fallback, /Login to register/, "fallback must keep the login CTA");
  assert.match(fallback, /Announcements/, "fallback must keep announcements");
});
