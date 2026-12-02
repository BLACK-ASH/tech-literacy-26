import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { nextPassageScrollTop } from "../lib/typing-viewport";

test("leaves scroll unchanged when the caret is already at the anchor", () => {
  assert.equal(nextPassageScrollTop(100, 400, 75, 0.25), 75);
});

test("scrolls down to bring a caret below the anchor into view", () => {
  assert.equal(nextPassageScrollTop(250, 400, 100, 0.25), 250);
});

test("never returns a negative scroll offset near the start of the passage", () => {
  assert.equal(nextPassageScrollTop(20, 400, 0, 0.25), 0);
  assert.equal(nextPassageScrollTop(20, 400, 50, 0.25), 0);
});

test("uses a one-third anchor by default", () => {
  const result = nextPassageScrollTop(500, 900, 0);
  assert.ok(Math.abs(result - (500 - 900 * 0.35)) < 1e-9);
});

test("typing client clips a bounded viewport and follows the current character", () => {
  const client = readFileSync(
    new URL("../components/typing-client.tsx", import.meta.url),
    "utf8",
  );

  assert.match(client, /import \{ nextPassageScrollTop \} from "@\/lib\/typing-viewport"/);
  assert.match(client, /ref=\{passageRef\}/);
  assert.match(client, /max-h-\[45vh\] overflow-hidden/);
  assert.match(client, /const currentCharRef = useRef<HTMLSpanElement>\(null\)/);
  assert.match(client, /nextPassageScrollTop\(/);
  assert.match(client, /\}, \[typed, index, rounds\]\);/);
  assert.match(client, /passage\.text\.split\(""\)\.map/);
});
