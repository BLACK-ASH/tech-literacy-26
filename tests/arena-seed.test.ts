import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  ARENA_SEED_EVENT_SLUGS,
  ARENA_SEED_PASSWORD,
  ARENA_SEED_SESSION,
  ARENA_SEED_USERS,
} from "../lib/arena-seed-users";

test("arena seed users are login-ready and cover player and admin roles", () => {
  assert.equal(ARENA_SEED_USERS.length, 3);
  assert.deepEqual(new Set(ARENA_SEED_USERS.map((user) => user.email)).size, 3);
  assert.deepEqual(new Set(ARENA_SEED_USERS.map((user) => user.rollNumber)).size, 3);
  assert.ok(ARENA_SEED_USERS.every((user) => user.emailVerified));
  assert.deepEqual(
    ARENA_SEED_USERS.map((user) => user.role),
    ["player", "player", "admin"],
  );
  assert.ok(ARENA_SEED_PASSWORD.length >= 12);
});

test("arena seed users are created only by an explicit opt-in script", () => {
  const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(packageJson.scripts["db:seed"], "tsx prisma/seed.ts");
  assert.equal(packageJson.scripts["db:seed:arena"], "SEED_ARENA_USERS=true tsx prisma/seed.ts");
});

test("arena seed registrations and session point at digital arena events", () => {
  assert.deepEqual(ARENA_SEED_EVENT_SLUGS, [
    "code-rush",
    "bug-hunt",
    "tech-quiz-arena",
    "keyboard-ninjas",
  ]);
  assert.ok(ARENA_SEED_EVENT_SLUGS.includes(ARENA_SEED_SESSION.eventSlug));
  assert.match(ARENA_SEED_SESSION.passCode, /^[A-F0-9]{8}$/);
  assert.equal(ARENA_SEED_SESSION.durationSeconds, 30 * 60);
});
