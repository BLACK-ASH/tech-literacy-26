import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const DETAIL_FILES = [
  "components/event-details/code-rush-detail.tsx",
  "components/event-details/bug-hunt-detail.tsx",
  "components/event-details/quiz-arena-detail.tsx",
  "components/event-details/keyboard-ninjas-detail.tsx",
  "components/event-details/ui-battle-detail.tsx",
  "components/event-details/lackathon-detail.tsx",
  "components/event-details/codequest-detail.tsx",
];

test("event detail motion uses supported one-shot scroll triggers", () => {
  for (const path of DETAIL_FILES) {
    const source = readFileSync(path, "utf8");
    assert.doesNotMatch(source, /\bonce:\s*true\b/, `${path} must not use unsupported once: true`);
    assert.match(source, /scrollTrigger:\s*\{[\s\S]*?toggleActions:\s*["']play none none none["']/, `${path} must use a supported one-shot scroll trigger`);
  }
});
