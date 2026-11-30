import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("dashboard layout wraps the player console in the shared stage", () => {
  const layoutPath = new URL("../app/dashboard/layout.tsx", import.meta.url);
  assert.ok(existsSync(layoutPath), "app/dashboard/layout.tsx is missing");
  const layout = readFileSync(layoutPath, "utf8");
  assert.match(layout, /app-stage app-stage--dashboard/);
});

test("dashboard page keeps every player action and section heading", () => {
  const page = source("app/dashboard/page.tsx");
  for (const component of [
    "ProfileForm",
    "TeamCreateForm",
    "InviteForm",
    "InvitationActions",
    "MemberRemoveButton",
    "Button",
  ]) {
    assert.match(page, new RegExp(`\\b${component}\\b`), `dashboard lost ${component}`);
  }
  for (const heading of [
    "My Registrations",
    "My Teams",
    "Pending Invitations",
    "Announcements",
    "My Results",
  ]) {
    assert.ok(page.includes(heading), `dashboard lost heading: ${heading}`);
  }
});

test("dashboard page adds event accents without importing animation libraries", () => {
  const page = source("app/dashboard/page.tsx");
  assert.match(page, /getEventDesign\(/);
  assert.match(page, /eventAccentStyle\(/);
  assert.doesNotMatch(page, /from ["']gsap/);
});
