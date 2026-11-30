import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_EVENT_SLUGS, isCanonicalEventSlug } from "../lib/event-seed-data";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

function read(rel: string) {
  return readFileSync(join(ROOT, rel), "utf8");
}

const PAGE = read("app/admin/events/page.tsx");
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
];

const FIXED_ERROR = "Event creation and deletion are disabled; the six canonical events are fixed";

test("canonical event seed data contains all six fixed slugs", () => {
  for (const slug of CANONICAL_SLUGS) {
    assert.ok(SEED.includes(`slug: "${slug}"`), `seed data must contain canonical slug ${slug}`);
  }
  assert.equal((SEED.match(/slug: "/g) ?? []).length, 6, "seed data must define exactly six slugs");
});

test("canonical slug guard exposes exactly the six fixed slugs", () => {
  assert.deepEqual(CANONICAL_EVENT_SLUGS, CANONICAL_SLUGS);
  for (const slug of CANONICAL_SLUGS) assert.equal(isCanonicalEventSlug(slug), true);
  for (const slug of ["legacy-event", "", null, undefined]) {
    assert.equal(isCanonicalEventSlug(slug), false, `non-canonical slug ${String(slug)} is rejected`);
  }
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
    ["admin events page", pageQuery],
    ["events API GET", apiQuery],
    ["events API PATCH", patch],
    ["events API DELETE", del],
    ["updateEventAction", updateAction],
  ] as const) {
    assert.match(source, /CANONICAL_EVENT_SLUGS|isCanonicalEventSlug/, `${label} applies the canonical-slug filter`);
  }
});

test("admin events page has no create-event form or controls", () => {
  assert.ok(!PAGE.includes("Create Event"), "page must not render a Create Event heading or button");
  assert.ok(!PAGE.includes("createEventAction"), "page must not import createEventAction");
  assert.ok(!PAGE.includes("deleteEventAction"), "page must not import deleteEventAction");
  assert.ok(!PAGE.includes("Delete</Button>"), "page must not render a Delete button");
  assert.ok(!PAGE.includes("action={deleteEventAction}"), "page must not wire a delete form");
});

test("admin events page still lists events and safe update form", () => {
  assert.ok(PAGE.includes("events.map"), "page must still list events from the database");
  assert.ok(PAGE.includes('action={updateEventAction}'), "page must still wire the update action");
  assert.ok(PAGE.includes('name="registrationOpen"'), "page must expose registrationOpen toggle");
  assert.ok(PAGE.includes('name="venue"'), "page must expose venue input");
  assert.ok(PAGE.includes('name="description"'), "page must expose description input");
  assert.ok(PAGE.includes('name="scheduleStart"'), "page must expose scheduleStart input");
  assert.ok(PAGE.includes('name="scheduleEnd"'), "page must expose scheduleEnd input");
  assert.ok(!PAGE.includes('name="slug"'), "page must not expose slug input");
  assert.ok(!PAGE.includes('name="name"'), "page must not expose name input");
  assert.ok(!PAGE.includes('name="category"'), "page must not expose category input");
  assert.ok(!PAGE.includes('name="mode"'), "page must not expose mode input");
  assert.ok(!PAGE.includes('name="participationType"'), "page must not expose participationType input");
  assert.ok(!PAGE.includes('name="durationMinutes"'), "page must not expose durationMinutes input");
  assert.ok(!PAGE.includes('name="rules"'), "page must not expose rules input");
  assert.ok(!PAGE.includes('name="instructions"'), "page must not expose instructions input");
  assert.ok(!PAGE.includes('name="prepDescription"'), "page must not expose prepDescription input");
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

test("updateEventAction only writes safe fields", () => {
  const start = ACTIONS.indexOf("export async function updateEventAction");
  const next = ACTIONS.indexOf("export async function", start + 1);
  const body = next === -1 ? ACTIONS.slice(start) : ACTIONS.slice(start, next);

  assert.ok(body.includes("registrationOpen"), "update action must handle registrationOpen");
  assert.ok(body.includes("scheduleStart"), "update action must handle scheduleStart");
  assert.ok(body.includes("scheduleEnd"), "update action must handle scheduleEnd");
  assert.ok(body.includes("venue"), "update action must handle venue");
  assert.ok(body.includes("description"), "update action must handle description");
  assert.ok(!body.includes("data.slug"), "update action must not write slug");
  assert.ok(!body.includes("data.name"), "update action must not write name");
  assert.ok(!body.includes("data.category"), "update action must not write category");
  assert.ok(!body.includes("data.mode"), "update action must not write mode");
  assert.ok(!body.includes("data.participationType"), "update action must not write participationType");
  assert.ok(!body.includes("data.durationMinutes"), "update action must not write durationMinutes");
  assert.ok(!body.includes("data.rules"), "update action must not write rules");
  assert.ok(!body.includes("data.instructions"), "update action must not write instructions");
  assert.ok(!body.includes("data.prepDescription"), "update action must not write prepDescription");
  assert.ok(!body.includes("data.published"), "update action must not write published");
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

test("event-by-id API route PATCH only allows safe fields", () => {
  const patchIndex = ID_ROUTE.indexOf("export async function PATCH");
  assert.ok(patchIndex !== -1, "route must export PATCH");
  const next = ID_ROUTE.indexOf("export async function", patchIndex + 1);
  const body = next === -1 ? ID_ROUTE.slice(patchIndex) : ID_ROUTE.slice(patchIndex, next);

  assert.ok(body.includes("registrationOpen"), "PATCH must allow registrationOpen");
  assert.ok(body.includes("scheduleStart"), "PATCH must allow scheduleStart");
  assert.ok(body.includes("scheduleEnd"), "PATCH must allow scheduleEnd");
  assert.ok(body.includes("venue"), "PATCH must allow venue");
  assert.ok(body.includes("description"), "PATCH must allow description");
  assert.ok(!body.includes("data.slug"), "PATCH must not write slug");
  assert.ok(!body.includes("data.name"), "PATCH must not write name");
  assert.ok(!body.includes("data.category"), "PATCH must not write category");
  assert.ok(!body.includes("data.mode"), "PATCH must not write mode");
  assert.ok(!body.includes("data.participationType"), "PATCH must not write participationType");
  assert.ok(!body.includes("data.durationMinutes"), "PATCH must not write durationMinutes");
  assert.ok(!body.includes("data.rules"), "PATCH must not write rules");
  assert.ok(!body.includes("data.instructions"), "PATCH must not write instructions");
  assert.ok(!body.includes("data.prepDescription"), "PATCH must not write prepDescription");
  assert.ok(!body.includes("data.published"), "PATCH must not write published");
});

test("event-by-id API route keeps audit and team-lock side effects", () => {
  assert.ok(ID_ROUTE.includes("lockTeamsForEvent"), "PATCH must keep lockTeamsForEvent side effect");
  assert.ok(ID_ROUTE.includes('"event.update"'), "PATCH must write AuditLog action event.update");
});
