import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("nav overlay exposes sign out for authenticated users", () => {
  const nav = readFileSync("components/public/nav-overlay.tsx", "utf8");
  assert.match(nav, /authClient\.signOut/);
  assert.match(nav, /SIGN OUT/);
  assert.match(nav, /router\.push\(["']\/["']\)/);
});
