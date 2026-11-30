import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("profile fields are visibly labelled and bound to their inputs", () => {
  const form = readFileSync(new URL("../components/profile-form.tsx", import.meta.url), "utf8");
  const fields = [
    ["Full name", "profile-full-name"],
    ["Player name", "profile-player-name"],
    ["Year", "profile-year"],
    ["Roll number", "profile-roll-number"],
  ];

  for (const [label, id] of fields) {
    assert.ok(form.includes(`htmlFor="${id}"`), `profile field ${label} is missing its label binding`);
    assert.ok(form.includes(`>${label}</label>`), `profile field ${label} is missing a visible label`);
    assert.ok(form.includes(`id="${id}"`), `profile field ${label} input is missing its id`);
  }
  assert.match(form, /className="app-stage__eyebrow"/);
});
