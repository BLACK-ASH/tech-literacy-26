import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("event detail loader only returns published events", () => {
  const src = readFileSync("lib/event-page-data.ts", "utf8");
  assert.match(src, /findFirst\(\{\s*where:\s*\{\s*slug,\s*published:\s*true\s*\}/);
  assert.doesNotMatch(src, /findUnique\(\{\s*where:\s*\{\s*slug\s*\}/);
});
