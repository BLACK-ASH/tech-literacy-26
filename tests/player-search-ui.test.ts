import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync("components/player-search.tsx", "utf8");

test("player search fetches results while the user types", () => {
  assert.match(source, /useEffect\(/, "player search must react to query changes");
  assert.match(source, /fetch\(`\/api\/players\/search/, "player search must call the search API");
});

test("player search shows an empty state when no names match", () => {
  assert.match(source, /No players found/, "player search must explain an empty result");
});
