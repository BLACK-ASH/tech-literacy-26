import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function source(rel: string) {
  return readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
}

test("code arena editor resets to the selected challenge template", () => {
  const client = source("components/arena-client.tsx");
  assert.match(client, /function resetCode\(\)/);
  assert.doesNotMatch(client, /window\.confirm/);
  assert.match(client, /<dialog/);
  assert.match(client, /ref=\{resetDialogRef\}/);
  assert.match(client, /resetDialogRef\.current\?\.showModal\(\)/);
  assert.match(client, /function confirmReset\(\)/);
  assert.match(client, /onClick=\{confirmReset\}/);
  assert.match(client, /setCode\(initialCode\(challenge, language\)\)/);
  assert.match(client, /setOutput\(""\)/);
  assert.match(client, /setResult\(null\)/);
  assert.match(client, /onClick=\{resetCode\}/);
  assert.match(client, />\s*Reset\s*</);
});
