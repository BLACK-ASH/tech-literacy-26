import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_EVENT_SLUGS, isCanonicalEventSlug } from "../lib/event-seed-data";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

function read(rel: string) {
  return readFileSync(join(ROOT, rel), "utf8");
}

const PAGE = read("app/admin/registrations/page.tsx");
const ACTIONS = read("app/admin/actions.ts");
const ROUTE = read("app/api/admin/events/route.ts");
const ID_ROUTE = read("app/api/admin/events/[id]/route.ts");
const SEED = read("lib/event-seed-data.ts");

const CANONICAL_SLUGS = [
  "code-rush",
  "bug-hunt",
  "tech-quiz-arena",
  "keyboard-ninjas",
  "ui-battle",
  "lackathon",
  "codequest",
];

const FIXED_ERROR = "Event creation and deletion are disabled; the seven canonical events are fixed";

test("canonical event seed data contains all seven fixed slugs", () => {
  for (const slug of CANONICAL_SLUGS) {
    assert.ok(SEED.includes(`slug: "${slug}"`), `seed data must contain canonical slug ${slug}`);
  }
  assert.equal((SEED.match(/slug: "/g) ?? []).length, 7, "seed data must define exactly seven slugs");
});

test("canonical slug guard exposes exactly the seven fixed slugs", () => {
  assert.deepEqual(CANONICAL_EVENT_SLUGS, CANONICAL_SLUGS);
  for (const slug of CANONICAL_SLUGS) assert.equal(isCanonicalEventSlug(slug), true);
  for (const slug of ["legacy-event", "", null, undefined]) {
    assert.equal(isCanonicalEventSlug(slug), false, `non-canonical slug ${String(slug)} is rejected`);
  }
});

test("dedicated admin events page is removed", () => {
  assert.equal(existsSync(join(ROOT, "app/admin/events/page.tsx")), false);
});

test("every admin event surface filters to canonical slugs", () => {
  const pageQuery = PAGE.slice(PAGE.indexOf("prisma.event.findMany"), PAGE.indexOf("return ("));
  const apiFindMany = ROUTE.indexOf("prisma.event.findMany");
  const apiQuery = ROUTE.slice(apiFindMany, ROUTE.indexOf("return NextResponse", apiFindMany));
  const patch = ID_ROUTE.slice(ID_ROUTE.indexOf("export async function PATCH"), ID_ROUTE.indexOf("export async function DELETE"));
  const del = ID_ROUTE.slice(ID_ROUTE.indexOf("export async function DELETE"));
  const updateAction = ACTIONS.slice(
    ACTIONS.indexOf("export async function updateEventAction"),
    ACTIONS.indexOf("export async function addRegistrationAction"),
  );

  for (const [label, source] of [
    ["registrations page event query", pageQuery],
    ["events API GET", apiQuery],
    ["events API PATCH", patch],
    ["events API DELETE", del],
    ["updateEventAction", updateAction],
  ] as const) {
    assert.match(source, /CANONICAL_EVENT_SLUGS|isCanonicalEventSlug/, `${label} applies the canonical-slug filter`);
  }
});

test("registration page has no event create or delete controls", () => {
  assert.ok(!PAGE.includes("Create Event"), "page must not render a Create Event heading or button");
  assert.ok(!PAGE.includes("createEventAction"), "page must not import createEventAction");
  assert.ok(!PAGE.includes("deleteEventAction"), "page must not import deleteEventAction");
  assert.ok(!PAGE.includes("Delete</Button>"), "page must not render a Delete button");
  assert.ok(!PAGE.includes("action={deleteEventAction}"), "page must not wire a delete form");
});

test("registration page hosts registration-only event controls", () => {
  assert.ok(PAGE.includes("events.map"), "page must still list canonical events");
  assert.ok(PAGE.includes('action={updateEventAction}'), "page must wire the registration update action");
  assert.ok(PAGE.includes('name="registrationOpen"'), "page must expose the registrationOpen toggle");
  assert.ok(PAGE.includes("Save"), "page must expose an explicit save action");
  assert.ok(PAGE.includes("CANONICAL_EVENT_SLUGS"), "page must filter events to canonical slugs");
  for (const field of ["description", "venue", "scheduleStart", "scheduleEnd", "slug", "name", "category", "mode", "participationType", "durationMinutes", "rules", "instructions", "prepDescription"]) {
    assert.ok(!PAGE.includes(`name="${field}"`), `page must not expose a ${field} input`);
  }
});

test("server actions remove createEventAction and deleteEventAction", () => {
  assert.ok(
    !ACTIONS.includes("export async function createEventAction"),
    "actions must not export createEventAction",
  );
  assert.ok(
    !ACTIONS.includes("export async function deleteEventAction"),
    "actions must not export deleteEventAction",
  );
});

test("updateEventAction writes only registrationOpen", () => {
  const start = ACTIONS.indexOf("export async function updateEventAction");
  const next = ACTIONS.indexOf("export async function", start + 1);
  const body = next === -1 ? ACTIONS.slice(start) : ACTIONS.slice(start, next);

  assert.ok(body.includes("registrationOpen"), "update action must handle registrationOpen");
  assert.ok(body.includes("lockTeamsForEvent"), "update action must lock teams when closing");
  assert.ok(body.includes('"event.update"'), "update action must audit event.update");
  assert.ok(body.includes('revalidatePath("/admin/registrations")'), "update action must revalidate registrations");
  assert.doesNotMatch(
    body,
    /str\(formData, "(description|venue|scheduleStart|scheduleEnd)"\)/,
    "update action must not read event detail fields",
  );
  assert.doesNotMatch(
    body,
    /data\.(description|venue|scheduleStart|scheduleEnd|slug|name|category|mode|participationType|durationMinutes|rules|instructions|prepDescription|published)/,
    "update action must not write event detail fields",
  );
});

test("events API route rejects POST with 405 after auth check", () => {
  const postIndex = ROUTE.indexOf("export async function POST");
  assert.ok(postIndex !== -1, "route must export POST");
  const adminCheck = ROUTE.indexOf("requireAdmin", postIndex);
  const status405 = ROUTE.indexOf("405", postIndex);
  assert.ok(adminCheck !== -1 && adminCheck < status405, "POST must check auth before returning 405");

  assert.ok(ROUTE.includes("status: 405"), "POST must return HTTP 405");
  assert.ok(ROUTE.includes(FIXED_ERROR), "POST must return the fixed-event error body");
  assert.ok(!ROUTE.includes("prisma.event.create"), "POST must not create an Event row");
});

test("events API route keeps GET for listing", () => {
  assert.ok(ROUTE.includes("export async function GET"), "route must still export GET");
  assert.ok(ROUTE.includes("prisma.event.findMany"), "GET must still list events");
});

test("event-by-id API route rejects DELETE with 405 after auth check", () => {
  const delIndex = ID_ROUTE.indexOf("export async function DELETE");
  assert.ok(delIndex !== -1, "route must export DELETE");
  const adminCheck = ID_ROUTE.indexOf("requireAdmin", delIndex);
  const status405 = ID_ROUTE.indexOf("405", delIndex);
  assert.ok(adminCheck !== -1 && adminCheck < status405, "DELETE must check auth before returning 405");

  assert.ok(ID_ROUTE.includes("status: 405"), "DELETE must return HTTP 405");
  assert.ok(ID_ROUTE.includes(FIXED_ERROR), "DELETE must return the fixed-event error body");
  assert.ok(!ID_ROUTE.includes("prisma.event.delete"), "DELETE must not delete an Event row");
});

test("event-by-id API route keeps 404 for unknown ids", () => {
  assert.ok(ID_ROUTE.includes("status: 404"), "route must still return 404 for unknown events");
  assert.ok(ID_ROUTE.includes("Event not found"), "route must still report event not found");
});

test("event-by-id API route PATCH writes only registrationOpen", () => {
  const patchIndex = ID_ROUTE.indexOf("export async function PATCH");
  assert.ok(patchIndex !== -1, "route must export PATCH");
  const next = ID_ROUTE.indexOf("export async function", patchIndex + 1);
  const body = next === -1 ? ID_ROUTE.slice(patchIndex) : ID_ROUTE.slice(patchIndex, next);

  assert.ok(body.includes("registrationOpen"), "PATCH must allow registrationOpen");
  assert.ok(body.includes("Only registrationOpen may be updated"), "PATCH must reject empty updates");
  assert.ok(body.includes("status: 400"), "PATCH must return 400 when no supported field is supplied");
  assert.doesNotMatch(
    body,
    /data\.(description|venue|scheduleStart|scheduleEnd|slug|name|category|mode|participationType|durationMinutes|rules|instructions|prepDescription|published)/,
    "PATCH must not write event detail fields",
  );
});

test("event-by-id API route keeps audit and team-lock side effects", () => {
  assert.ok(ID_ROUTE.includes("lockTeamsForEvent"), "PATCH must keep lockTeamsForEvent side effect");
  assert.ok(ID_ROUTE.includes('"event.update"'), "PATCH must write AuditLog action event.update");
});
