import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

type Passage = { id: string; text: string; order: number };
type TypingRoundModule = {
  firstTypingRounds: <T extends Passage>(passages: readonly T[], limit?: number) => T[];
  typingStates: (typed: string, target: string) => string[];
};

function source(rel: string) {
  return readFileSync(new URL(rel, import.meta.url), "utf8");
}

async function loadRounds(): Promise<TypingRoundModule> {
  const loaded = await import("../lib/typing-rounds").catch(() => null);
  assert.ok(loaded, "typing round helpers must exist");
  return loaded as TypingRoundModule;
}

function passage(id: string, text: string, order: number): Passage {
  return { id, text, order };
}

test("firstTypingRounds keeps the first three passages in API order", async () => {
  const { firstTypingRounds } = await loadRounds();
  const input = [
    passage("p3", "third passage", 2),
    passage("p1", "first passage", 0),
    passage("p2", "second passage", 1),
    passage("p4", "fourth passage", 3),
  ];

  assert.deepEqual(firstTypingRounds(input), [input[0], input[1], input[2]]);
  assert.deepEqual(firstTypingRounds(input, 2), [input[0], input[1]]);
});

test("firstTypingRounds does not invent passages when fewer than three exist", async () => {
  const { firstTypingRounds } = await loadRounds();
  const input = [passage("p2", "second passage", 1), passage("p1", "first passage", 0)];

  const rounds = firstTypingRounds(input);

  assert.deepEqual(rounds, input);
  assert.equal(rounds.length, 2);
  assert.ok(rounds.every((item) => item.id.length > 0 && item.text.length > 0), "no placeholder passages");
});

test("typingStates marks correct, incorrect, current, pending, and extra characters", async () => {
  const { typingStates } = await loadRounds();
  const target = "hello";

  assert.deepEqual(typingStates("hel", target), ["correct", "correct", "correct", "current", "pending"]);
  assert.deepEqual(typingStates("hxl", target), ["correct", "incorrect", "correct", "current", "pending"]);
  assert.deepEqual(typingStates("hello", target), ["correct", "correct", "correct", "correct", "correct"]);
  assert.deepEqual(typingStates("hellox", target), ["correct", "correct", "correct", "correct", "correct", "incorrect"]);
  assert.deepEqual(typingStates("", target), ["current", "pending", "pending", "pending", "pending"]);
});

test("typing client uses only the three bounded rounds and shows an unavailable state", () => {
  const client = source("../components/typing-client.tsx");

  assert.match(client, /from "@\/lib\/typing-rounds"/);
  assert.match(client, /firstTypingRounds\(data\.passages \|\| \[\]\)/);
  assert.match(client, /rounds\.length !== 3/);
  assert.match(client, /unavailable/i);
  assert.doesNotMatch(client, /placeholder passage/i);
});

test("typing client starts timing on first input and shows live plus server metrics", () => {
  const client = source("../components/typing-client.tsx");

  assert.match(client, /if \(!start\) \{[\s\S]*setStart\(Date\.now\(\)\);[\s\S]*\}/);
  assert.match(client, /setInterval\(\(\) => setElapsedMs\(Date\.now\(\) - start\), 250\)/);
  assert.match(client, /computeTypingMetrics\(\{ typedText: typed, errors, timeMs: elapsedMs \}\)/);
  assert.match(client, /data\.wpm\.toFixed\(1\)/);
  assert.match(client, /data\.accuracy\.toFixed\(1\)/);
  assert.match(client, /typingStates\(typed, passage\.text\)/);
  assert.match(client, /<input/);
});

test("typing client advances, summarizes, and keeps per-passage drafts", () => {
  const client = source("../components/typing-client.tsx");

  assert.match(client, /fetch\(`\/api\/arena\/\$\{sessionId\}\/typing\/submit`/);
  assert.match(client, /index < rounds\.length - 1/);
  assert.match(client, /setIndex\(index \+ 1\)/);
  assert.match(client, /setFinished\(true\)/);
  assert.match(client, /roundResults\.map\(/);
  assert.match(client, /scope: `typing:\$\{passageId\}`/);
  assert.match(client, /draft\?scope=\$\{encodeURIComponent\(`typing:\$\{passageId\}`\)\}/);
  assert.match(client, /const target = rounds\[index\]\?\.text \?\? ""/);
  assert.match(client, /data\.data\.typedText\.length < target\.length/);
});
