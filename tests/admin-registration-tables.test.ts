import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PAGE_SIZE,
  normalizePage,
  pageHref,
} from "../components/admin/data-table";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

const registrations = read("app/admin/registrations/page.tsx");
const players = read("app/admin/players/page.tsx");

test("page size is bounded at 25 rows", () => {
  assert.equal(PAGE_SIZE, 25);
});

test("normalizePage rejects invalid and repeated query params", () => {
  assert.equal(normalizePage(undefined), 1);
  assert.equal(normalizePage(""), 1);
  assert.equal(normalizePage("3"), 3);
  assert.equal(normalizePage(["2", "9"]), 2);
  assert.equal(normalizePage("0"), 1);
  assert.equal(normalizePage("-4"), 1);
  assert.equal(normalizePage("2.5"), 1);
  assert.equal(normalizePage("abc"), 1);
});

test("pageHref keeps active filters and replaces only the page", () => {
  assert.equal(
    pageHref(
      "/admin/registrations",
      { q: "alex", eventId: "event-1", status: "active" },
      2,
    ),
    "/admin/registrations?q=alex&eventId=event-1&status=active&page=2",
  );
  assert.equal(
    pageHref("/admin/players", { q: "", eventId: undefined }, 3),
    "/admin/players?page=3",
  );
});

test("registrations page has event, status and search filters plus table headers", () => {
  assert.match(registrations, /<form[^>]*method="get"/, "filter form submits via GET");
  for (const name of ["q", "eventId", "status"]) {
    assert.match(registrations, new RegExp(`name="${name}"`), `${name} filter control`);
  }
  for (const header of ["Player", "Roll number", "Event", "Status", "Registered"]) {
    assert.match(registrations, new RegExp(`<th[^>]*>${header}</th>`), `${header} column header`);
  }
});

test("players page has a search filter and player-only table headers", () => {
  assert.match(players, /<form[^>]*method="get"/, "filter form submits via GET");
  assert.match(players, /name="q"/, "player search control");
  for (const header of ["Player name", "Full name", "Roll number", "Email", "Year"]) {
    assert.match(players, new RegExp(`<th[^>]*>${header}</th>`), `${header} column header`);
  }
});

test("both pages normalize query params and query bounded server-side pages", () => {
  for (const [label, source] of [
    ["registrations", registrations],
    ["players", players],
  ] as const) {
    assert.match(
      source,
      /Promise<\{[^}]*string \| string\[\] \| undefined[^}]*\}>/,
      `${label} types searchParams as a promise`,
    );
    assert.match(source, /await searchParams/, `${label} awaits query params`);
    assert.match(source, /normalizePage\(/, `${label} normalizes the page param`);
    assert.match(source, /\.count\(/, `${label} computes a total for page count`);
    assert.match(source, /pageCount/, `${label} clamps to a computed page count`);
    assert.match(source, /skip: \(page - 1\) \* PAGE_SIZE/, `${label} skips by page`);
    assert.match(source, /take: PAGE_SIZE/, `${label} takes a bounded page`);
    assert.doesNotMatch(source, /take: (?:500|200)\b/, `${label} has no unbounded list`);
  }
});

test("registrations and players remain separate from session participants", () => {
  assert.match(registrations, /prisma\.eventRegistration\.findMany/);
  assert.doesNotMatch(registrations, /prisma\.playerProfile\.findMany/);
  assert.match(players, /prisma\.playerProfile\.findMany/);
  assert.doesNotMatch(players, /prisma\.eventRegistration\.findMany/);

  for (const [label, source] of [
    ["registrations", registrations],
    ["players", players],
  ] as const) {
    assert.doesNotMatch(source, /SessionParticipant|prisma\.sessionParticipant/, `${label} has no participant rows`);
    assert.doesNotMatch(source, /warningsCount|terminatedReason|joinedAt/, `${label} has no participant fields`);
  }
  assert.match(registrations, /href="\/admin\/sessions"/, "registration page links to live session management");
});

test("walk-in forms stay in distinct panels outside the tables", () => {
  const regPanel = registrations.match(
    /<Card aria-label="Add registration \/ walk-in">([\s\S]*?)<\/Card>/,
  );
  assert.ok(regPanel, "registrations page has a labeled walk-in panel");
  assert.match(regPanel[1], /action=\{addRegistrationAction\}/);
  assert.match(regPanel[1], /name="rollNumber"/);
  assert.match(registrations, /action=\{deleteRegistrationAction\}/);
  assert.ok(registrations.indexOf(regPanel[0]) < registrations.indexOf("<table"));

  const playerPanel = players.match(
    /<Card aria-label="Add player \/ walk-in">([\s\S]*?)<\/Card>/,
  );
  assert.ok(playerPanel, "players page has a labeled add-player panel");
  assert.match(playerPanel[1], /action=\{createPlayerAction\}/);
  assert.match(
    players,
    /<Card aria-label="Edit player">[\s\S]*?action=\{updatePlayerAction\}[\s\S]*?action=\{deletePlayerAction\}[\s\S]*?<\/Card>/,
    "update and delete forms live in a dedicated edit panel",
  );
  assert.ok(players.indexOf(playerPanel[0]) < players.indexOf("<table"));

  for (const [label, source] of [
    ["registrations", registrations],
    ["players", players],
  ] as const) {
    const table = source.slice(source.indexOf("<table"));
    assert.doesNotMatch(table, /action=\{createPlayerAction\}|action=\{addRegistrationAction\}/, `${label} add form is not in a row`);
  }
});

test("registration rows are read-only apart from an edit link", () => {
  const table = registrations.slice(
    registrations.indexOf("<table"),
    registrations.indexOf("</table>"),
  );
  assert.doesNotMatch(table, /<form\b|action=\{deleteRegistrationAction\}/, "no delete form in the table");
  assert.match(
    table,
    /<Link\s+href=\{pageHref\("\/admin\/registrations", \{ q, eventId, status, edit: registration\.id \}, page\)\}/,
    "row link carries the active filters, page and selected registration",
  );
  assert.match(table, />\s*Edit\s*</, "row control is an Edit link");
});

test("registration removal lives in a selection panel outside the table", () => {
  const panel = registrations.match(
    /<Card aria-label="Remove registration">([\s\S]*?)<\/Card>/,
  );
  assert.ok(panel, "registrations page has a labeled remove panel");
  assert.match(panel[1], /action=\{deleteRegistrationAction\}/);
  assert.match(panel[1], /selected\.player\./, "panel shows the selected registration's player");
  assert.match(panel[1], /selected\.event\.name/, "panel shows the selected registration's event");
  assert.match(panel[1], /value=\{selected\.id\}/, "panel submits the selected registration id");
  assert.ok(
    registrations.indexOf(panel[0]) < registrations.indexOf("<table"),
    "remove panel is outside and before the table",
  );
  assert.match(registrations, /firstParam\(query\.edit\)/, "selection comes from the edit query param");
});
