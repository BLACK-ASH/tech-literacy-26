import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { adminNavItems } from "../lib/admin-navigation";

const SHELL_PATH = "components/admin/admin-shell.tsx";
const LAYOUT_PATH = "app/admin/layout.tsx";
const PAGE_PATH = "app/admin/page.tsx";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("admin layout wraps children in AdminShell inside the admin stage", () => {
  const layout = source(LAYOUT_PATH);
  assert.match(
    layout,
    /import \{ AdminShell \} from ["']@\/components\/admin\/admin-shell["']/,
    "layout must import the shared admin shell",
  );
  assert.match(
    layout,
    /<div className="app-stage app-stage--admin">\s*<AdminShell>\{children\}<\/AdminShell>\s*<\/div>/,
    "the admin stage must wrap the shell and its children",
  );
});

test("shell is a client component that renders all helper destinations", () => {
  assert.ok(existsSync(new URL(`../${SHELL_PATH}`, import.meta.url)), `${SHELL_PATH} is missing`);
  const shell = source(SHELL_PATH);
  assert.match(shell, /^"use client";/);
  assert.match(shell, /from ["']@\/lib\/admin-navigation["']/);
  assert.match(shell, /adminNavItems\.map\(/);
  assert.match(shell, /href=\{item\.href\}/);
  assert.match(shell, /\{item\.label\}/);
  assert.equal(adminNavItems.length, 8, "the shell menu must cover all remaining destinations");
});

test("active marking comes from usePathname and activeSectionForPath", () => {
  const shell = source(SHELL_PATH);
  assert.match(shell, /usePathname\(\)/);
  assert.match(shell, /activeSectionForPath\(pathname\)/);
  assert.match(shell, /item\.href === activeHref/);
  assert.match(shell, /aria-current=\{active \? "page" : undefined\}/);
});

test("Back uses history with the helper fallback, and links to the dashboard on overview", () => {
  const shell = source(SHELL_PATH);
  assert.match(shell, /backDestinationForPath\(pathname\)/);
  assert.match(shell, /pathname === "\/admin"/);
  assert.match(shell, /<Link href=\{backHref\}/);
  assert.match(shell, /Back to site/);
  assert.match(shell, /window\.history\.length > 1/);
  assert.match(shell, /router\.back\(\)/);
  assert.match(shell, /router\.push\(backHref\)/);
  assert.match(shell, />Back</);
});

test("mobile menu toggles a collapsible nav without fixed-width overflow", () => {
  const shell = source(SHELL_PATH);
  assert.match(shell, /useState\(false\)/);
  assert.match(shell, /aria-expanded=\{menuOpen\}/);
  assert.match(shell, /aria-controls="admin-nav"/);
  assert.match(shell, /menuOpen \? "flex" : "hidden"/);
  assert.match(shell, /lg:hidden/);
  assert.match(shell, /lg:flex/);
  assert.match(shell, /w-full/);
  assert.doesNotMatch(shell, /(?:w|min-w|max-w)-\[\d+(?:\.\d+)?px\]/, "fixed pixel widths must not overflow at 390px");
  assert.doesNotMatch(shell, /(?:from ["']gsap|lucide|react-icons)/, "navigation uses text labels only");
});

test("admin overview keeps stat cards and drops the duplicate section grid", () => {
  const page = source(PAGE_PATH);
  assert.match(page, /await requireAdmin\(\)/);
  assert.match(page, /prisma\.playerProfile\.count\(\)/);
  assert.match(page, /prisma\.auditLog\.count\(\)/);
  for (const label of ["Players", "Events", "Registrations", "Teams", "Sessions", "Pending Results", "Audit Logs"]) {
    assert.ok(page.includes(`["${label}",`), `stat card missing: ${label}`);
  }
  assert.match(page, /<Card key=\{String\(label\)\}>/);
  assert.match(page, /\{admin\.user\.email\}/);
  assert.doesNotMatch(page, /const sections = \[/, "duplicate section list must be removed");
  assert.doesNotMatch(page, /sections\.map\(/, "duplicate card grid must be removed");
  assert.doesNotMatch(page, /<Button>Open<\/Button>/, "duplicate Open buttons must be removed");
});
