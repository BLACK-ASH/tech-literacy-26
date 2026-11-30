import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("app stage does not let rounded-md override button styling", () => {
  const css = readFileSync("styles/app-stage.css", "utf8");
  assert.doesNotMatch(css, /\.app-stage \.rounded-lg,\s*\.app-stage \.rounded-md\s*\{/);
  assert.match(css, /\.app-stage button\s*\{/);
});
