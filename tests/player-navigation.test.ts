import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("global menu offers Arena only to signed-in non-admins", () => {
  const nav = source("components/public/nav-overlay.tsx");
  const layout = source("app/layout.tsx");

  assert.match(nav, /isAdmin\??:\s*boolean/, "NavOverlay needs the role from the root layout");
  assert.match(nav, /const signedIn = authLabel !== "Login";/, "existing sign-in detection must stay");
  assert.match(nav, /signedIn\s*&&\s*!isAdmin/, "Arena link must require a signed-in non-admin");
  assert.match(
    nav,
    /\.\.\.\(\s*showPlayerArena\s*\?\s*\[\{\s*label:\s*"Arena",\s*href:\s*"\/join"\s*\}\]\s*:\s*\[\]\s*\),/,
    "signed-in non-admins get an Arena link to /join in the overlay",
  );
  assert.match(nav, /\.\.\.NAV_LINKS/, "existing navigation links must stay");
  assert.match(nav, /\{ label: authLabel, href: authHref \}/, "existing auth link must stay");
  assert.match(nav, /\{ label: secondaryLabel, href: secondaryHref \}/, "existing secondary link must stay");

  assert.match(layout, /isAdmin=\{isAdmin\}/, "root layout must supply the admin role to the menu");
  assert.match(layout, /\.role === "admin"/, "existing admin detection must stay");
  assert.match(layout, /authLabel=\{session\?\.user \? "Dashboard" : "Login"\}/);
});

test("NavOverlay keeps its GSAP animation and sign-out flow", () => {
  const nav = source("components/public/nav-overlay.tsx");

  assert.match(nav, /gsap\.context\(/);
  assert.match(nav, /gsap\.matchMedia\(/);
  assert.match(nav, /prefers-reduced-motion: no-preference/);
  assert.match(nav, /prefers-reduced-motion: reduce/);
  assert.match(nav, /gsap\.fromTo\(links/);
  assert.match(nav, /gsap\.set\(overlay/);
  assert.match(nav, /linksRef\.current\?\.querySelectorAll\("a"\)/);
  assert.match(nav, /authClient\.signOut\(\)/);
  assert.match(nav, /router\.push\("\/"\)/);
  assert.match(nav, /SIGN OUT/);
});

test("dashboard header shows an Arena link to /join only for non-admins", () => {
  const page = source("app/dashboard/page.tsx");

  assert.match(page, /const isAdmin = user\.role === "admin";/, "dashboard needs the existing user role");
  assert.match(page, /\{!isAdmin && \([\s\S]*?<Link href="\/join">[\s\S]*?<Button>Arena<\/Button>[\s\S]*?<\/Link>[\s\S]*?\)\}/);
  assert.match(page, /<span className="app-stage__chip">\{user\.email\}<\/span>/, "email chip must stay");
});

test("dashboard keeps active-session joins and the pass-code entry path", () => {
  const page = source("app/dashboard/page.tsx");
  const client = source("components/dashboard-arena-list.tsx");

  assert.match(page, /prisma\.session\.findMany\(/);
  assert.match(page, /status:\s*\{\s*in:\s*\["waiting",\s*"live",\s*"paused"\]/);
  assert.match(page, /take:\s*5/);
  assert.ok(
    client.includes('session.hasParticipant ? `/arena/${session.id}` : "/join"'),
    "existing active-session buttons must be unchanged",
  );
  assert.match(client, /Enter Arena/);
  assert.match(client, /Join Arena/);
  assert.doesNotMatch(page, /passCode/, "dashboard must not expose session pass codes");
});
