import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("layout owns the only main-content id", () => {
  const layout = readFileSync("app/layout.tsx", "utf8");
  const home = readFileSync("app/page.tsx", "utf8");
  const eventsIndex = readFileSync("components/public/events-index.tsx", "utf8");
  assert.equal(layout.match(/id="main-content"/g)?.length ?? 0, 1);
  assert.doesNotMatch(home, /id="main-content"/);
  assert.doesNotMatch(eventsIndex, /id="main-content"/);
});
