import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

type CsvModule = { toCsv: (headers: string[], rows: Array<Array<string | number | null | undefined>>) => string };

async function loadCsv(): Promise<CsvModule> {
  const loaded = await import("../lib/csv").catch(() => null);
  assert.ok(loaded, "CSV helper must exist");
  return loaded as CsvModule;
}

function source(rel: string) {
  return readFileSync(new URL(rel, import.meta.url), "utf8");
}

test("toCsv writes a header and one line per row", async () => {
  const { toCsv } = await loadCsv();
  assert.equal(
    toCsv(["Player", "Score"], [["Ada", 10], ["Grace", 20]]),
    "Player,Score\nAda,10\nGrace,20\n",
  );
});

test("toCsv quotes commas, quotes, and newlines", async () => {
  const { toCsv } = await loadCsv();
  assert.equal(
    toCsv(["Name"], [['Ada, "The Countess"'], ["line\nbreak"]]),
    'Name\n"Ada, ""The Countess"""\n"line\nbreak"\n',
  );
});

test("toCsv neutralises spreadsheet formulas", async () => {
  const { toCsv } = await loadCsv();
  assert.equal(toCsv(["Name"], [["=1+1"], ["+SUM(A1)"], ["-2"], ["@cmd"]]), "Name\n'=1+1\n'+SUM(A1)\n'-2\n'@cmd\n");
});

test("registration export is admin-only, filtered, and attached", () => {
  const route = source("../app/api/admin/registrations/export/route.ts");
  assert.match(route, /requireAdmin\(\)/);
  assert.match(route, /searchParams\.get\("eventId"\)/);
  assert.match(route, /text\/csv/);
  assert.match(route, /Content-Disposition/);
  assert.match(route, /toCsv\(/);
});

test("result export is admin-only, filtered, and attached", () => {
  const route = source("../app/api/admin/results/export/route.ts");
  assert.match(route, /requireAdmin\(\)/);
  assert.match(route, /searchParams\.get\("sessionId"\)/);
  assert.match(route, /text\/csv/);
  assert.match(route, /Content-Disposition/);
  assert.match(route, /toCsv\(/);
});

test("admin pages link to the exports", () => {
  assert.match(source("../app/admin/registrations/page.tsx"), /\/api\/admin\/registrations\/export/);
  assert.match(source("../app/admin/results/page.tsx"), /\/api\/admin\/results\/export/);
});
