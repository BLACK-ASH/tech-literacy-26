import assert from "node:assert/strict";
import test from "node:test";
import {
  activeSectionForPath,
  adminNavItems,
  backDestinationForPath,
} from "../lib/admin-navigation";

const EXPECTED = [
  { label: "Overview", href: "/admin" },
  { label: "Players", href: "/admin/players" },
  { label: "Registrations", href: "/admin/registrations" },
  { label: "Teams", href: "/admin/teams" },
  { label: "Sessions", href: "/admin/sessions" },
  { label: "Results", href: "/admin/results" },
  { label: "Announcements", href: "/admin/announcements" },
  { label: "Audit Logs", href: "/admin/audit" },
];

test("admin sidebar lists exactly the expected destinations", () => {
  assert.deepEqual(adminNavItems, EXPECTED);
});

test("admin sidebar no longer exposes Challenges authoring", () => {
  assert.equal(adminNavItems.some((item) => String(item.href) === "/admin/challenges"), false);
});

test("activeSectionForPath resolves each destination by exact path", () => {
  for (const item of EXPECTED) assert.equal(activeSectionForPath(item.href), item.href);
});

test("activeSectionForPath supports nested control-room paths and trailing slashes", () => {
  assert.equal(activeSectionForPath("/admin/sessions/clx123"), "/admin/sessions");
  assert.equal(activeSectionForPath("/admin/players/"), "/admin/players");
  assert.equal(activeSectionForPath("/admin/audit/extra"), null);
  assert.equal(activeSectionForPath("/admin/unknown"), null);
  assert.equal(activeSectionForPath("/dashboard"), null);
});

test("backDestinationForPath uses safe admin fallbacks", () => {
  assert.equal(backDestinationForPath("/admin"), "/dashboard");
  assert.equal(backDestinationForPath("/admin/players"), "/admin");
  assert.equal(backDestinationForPath("/admin/sessions"), "/admin");
  assert.equal(backDestinationForPath("/admin/sessions/clx123"), "/admin/sessions");
  assert.equal(backDestinationForPath("/dashboard"), "/admin");
});
