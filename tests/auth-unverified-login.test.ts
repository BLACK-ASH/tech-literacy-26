import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("auth config allows login without email verification and sends no verification email", () => {
  const auth = readFileSync("lib/auth.ts", "utf8");
  assert.match(auth, /requireEmailVerification:\s*false/);
  assert.doesNotMatch(auth, /emailVerification/);
  assert.doesNotMatch(auth, /sendVerificationEmail/);
});
