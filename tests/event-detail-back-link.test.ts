import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const files = [
  "components/event-details/code-rush-detail.tsx",
  "components/event-details/bug-hunt-detail.tsx",
  "components/event-details/quiz-arena-detail.tsx",
  "components/event-details/keyboard-ninjas-detail.tsx",
  "components/event-details/ui-battle-detail.tsx",
  "components/event-details/lackathon-detail.tsx",
  "components/event-details/codequest-detail.tsx",
  "components/event-details/event-detail-fallback.tsx",
];

test("event detail pages include a top back to events link", () => {
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    assert.match(src, /Back to events/);
    assert.match(src, /href="\/events"/);
  }
});
