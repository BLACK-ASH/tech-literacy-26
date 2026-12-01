import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const ADMIN_PAGES = [
  "app/admin/page.tsx",
  "app/admin/announcements/page.tsx",
  "app/admin/audit/page.tsx",
  "app/admin/players/page.tsx",
  "app/admin/registrations/page.tsx",
  "app/admin/results/page.tsx",
  "app/admin/sessions/page.tsx",
  "app/admin/teams/page.tsx",
];

function source(path: string) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("admin layout provides the shared stage shell", () => {
  assert.ok(existsSync(new URL("../app/admin/layout.tsx", import.meta.url)), "app/admin/layout.tsx is missing");
  const layout = source("app/admin/layout.tsx");
  assert.match(layout, /app-stage app-stage--admin/);
});

test("all known admin page routes exist", () => {
  for (const path of ADMIN_PAGES) {
    assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), `admin route is missing: ${path}`);
  }
});

test("the Challenges authoring page is gone", () => {
  assert.equal(existsSync(new URL("../app/admin/challenges/page.tsx", import.meta.url)), false);
});

test("admin pages add no GSAP animation", () => {
  for (const path of ADMIN_PAGES) {
    assert.doesNotMatch(source(path), /from ["']gsap/, `admin page imports gsap: ${path}`);
  }
});

test("app stage styles include the admin variant and table treatment", () => {
  const css = source("styles/app-stage.css");
  assert.match(css, /\.app-stage--admin/);
  assert.match(css, /table/);
});
