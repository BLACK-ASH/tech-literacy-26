import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mock, test } from "node:test";
import { createParticipantPostHandler } from "../app/api/admin/sessions/[id]/participants/route";
import {
  decideParticipantAdmission,
  parseParticipantIdentity,
  participantStatusForSession,
} from "../lib/admin-session-monitor";

function source(rel: string) {
  return readFileSync(new URL(rel, import.meta.url), "utf8");
}

const route = source("../app/api/admin/sessions/[id]/participants/route.ts");
const controlRoom = source("../components/admin/session-control-room.tsx");
const monitor = source("../lib/admin-session-monitor.ts");

// --- Runtime handler tests with injected dependencies ---

type HandlerDeps = Parameters<typeof createParticipantPostHandler>[0];
const routeContext = { params: Promise.resolve({ id: "s1" }) };

function participantRequest(body: unknown = { rollNumber: "R1" }) {
  return new Request("http://localhost/api/admin/sessions/s1/participants", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

type FixtureOptions = {
  admin?: boolean;
  sessionStatus?: string;
  profile?: { id: string } | null;
  registration?: { id: string; status: string } | null;
  existingParticipant?: { id: string; status: string } | null;
};

function fixture(options: FixtureOptions = {}) {
  const sessionFind = mock.fn(async () => ({
    id: "s1",
    eventId: "e1",
    status: options.sessionStatus ?? "created",
    passCode: "1234",
    durationSeconds: 300,
    remainingSeconds: 300,
    createdBy: "admin1",
    createdAt: new Date(),
    startedAt: null,
    pausedAt: null,
    endedAt: null,
  }));
  const profileFind = mock.fn(async () => (
    options.profile === undefined ? { id: "pl1", rollNumber: "R1" } : options.profile
  ));
  const registrationFind = mock.fn(async () => (
    options.registration === undefined ? { id: "reg1", status: "active" } : options.registration
  ));
  const participantFind = mock.fn(async () => options.existingParticipant ?? null);
  const participantCreate = mock.fn(async () => ({
    id: "sp1",
    sessionId: "s1",
    playerId: "pl1",
    status: options.sessionStatus === "live" || options.sessionStatus === "paused" ? "active" : "joined",
    joinedAt: new Date(),
  }));
  const audit = mock.fn(async (...args: unknown[]) => {
    void args;
  });
  const prisma = {
    session: { findUnique: sessionFind },
    playerProfile: { findUnique: profileFind },
    eventRegistration: {
      findUnique: registrationFind,
      create: mock.fn(async () => ({ id: "reg2" })),
      update: mock.fn(async () => ({ id: "reg1" })),
    },
    user: { findUnique: mock.fn(async () => ({ id: "u1" })), create: mock.fn(async () => ({ id: "u1" })) },
    sessionParticipant: { findUnique: participantFind, create: participantCreate },
  } as unknown as HandlerDeps["prisma"];
  const deps: HandlerDeps = {
    requireAdmin: async () => (options.admin === false ? null : { user: { id: "admin1" } }),
    prisma,
    auditLog: audit as unknown as HandlerDeps["auditLog"],
  };
  return { deps, sessionFind, profileFind, registrationFind, participantFind, participantCreate, audit };
}

test("runtime: auth failure is 403 before body parsing or any Prisma read", async () => {
  const f = fixture({ admin: false });
  const parse = mock.fn(() => {
    throw new Error("body was parsed");
  });
  const request = { json: parse } as unknown as Request;

  const res = await createParticipantPostHandler(f.deps)(request, routeContext);

  assert.equal(res.status, 403);
  assert.deepEqual(await res.json(), { error: "Forbidden" });
  assert.equal(parse.mock.calls.length, 0, "request body was never parsed");
  assert.equal(f.sessionFind.mock.calls.length, 0, "no session read");
  assert.equal(f.profileFind.mock.calls.length, 0, "no profile read");
  assert.equal(f.audit.mock.calls.length, 0, "no audit write");
});

test("runtime: eligible registered player is added with mapped status and one audit", async () => {
  const f = fixture({ profile: { id: "pl1" }, registration: { id: "reg1", status: "active" } });

  const res = await createParticipantPostHandler(f.deps)(participantRequest(), routeContext);

  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.duplicate, false);
  assert.equal(body.participant.id, "sp1");
  assert.equal(body.participant.status, "joined");
  assert.equal(f.participantCreate.mock.calls.length, 1);
  assert.equal(f.audit.mock.calls.length, 1);
  const args = f.audit.mock.calls[0].arguments;
  assert.equal(args[1], "session.participant.add");
  assert.equal(args[3], "s1");
  assert.deepEqual(args[4], {
    sessionId: "s1",
    playerId: "pl1",
    actorId: "admin1",
    walkIn: false,
    status: "joined",
  });
});

test("runtime: duplicate participant returns 200 with no second row or audit", async () => {
  const f = fixture({ existingParticipant: { id: "sp-existing", status: "joined" } });

  const res = await createParticipantPostHandler(f.deps)(participantRequest(), routeContext);

  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {
    participant: { id: "sp-existing", status: "joined" },
    duplicate: true,
  });
  assert.equal(f.participantCreate.mock.calls.length, 0);
  assert.equal(f.audit.mock.calls.length, 0);
});

test("runtime: identified unregistered player without walk-in data is 403 NOT_REGISTERED", async () => {
  const f = fixture({ profile: { id: "pl1" }, registration: null });

  const res = await createParticipantPostHandler(f.deps)(participantRequest(), routeContext);

  assert.equal(res.status, 403);
  assert.deepEqual(await res.json(), { error: "Not registered for this event", code: "NOT_REGISTERED" });
  assert.equal(f.participantFind.mock.calls.length, 0, "no participant lookup");
  assert.equal(f.participantCreate.mock.calls.length, 0);
  assert.equal(f.audit.mock.calls.length, 0);
});

test("runtime: ended session is 409 SESSION_ENDED before identity checks", async () => {
  const f = fixture({ sessionStatus: "ended" });

  const res = await createParticipantPostHandler(f.deps)(participantRequest(), routeContext);

  assert.equal(res.status, 409);
  assert.deepEqual(await res.json(), { error: "Session has ended", code: "SESSION_ENDED" });
  assert.equal(f.profileFind.mock.calls.length, 0, "no profile lookup");
  assert.equal(f.audit.mock.calls.length, 0);
});

// --- Pure eligibility / validation logic ---

test("parseParticipantIdentity accepts a trimmed roll number with optional explicit walk-in identity", () => {
  assert.deepEqual(parseParticipantIdentity({ rollNumber: "  R1  ", fullName: " Ada ", year: " 2 " }), {
    rollNumber: "R1",
    fullName: "Ada",
    year: "2",
  });
  assert.deepEqual(parseParticipantIdentity({ rollNumber: "R2" }), { rollNumber: "R2" });
  assert.deepEqual(parseParticipantIdentity({ rollNumber: "R3", fullName: null, year: undefined }), { rollNumber: "R3" });
});

test("parseParticipantIdentity rejects missing or malformed identity", () => {
  for (const body of [null, undefined, "R1", [], {}, { rollNumber: "  " }, { rollNumber: 42 }, { rollNumber: "R1", fullName: 7 }, { rollNumber: "R1", year: {} }]) {
    assert.equal(parseParticipantIdentity(body), null, `reject ${JSON.stringify(body)}`);
  }
});

test("participantStatusForSession maps waiting to joined and live/paused to active", () => {
  assert.equal(participantStatusForSession("created"), "joined");
  assert.equal(participantStatusForSession("waiting"), "joined");
  assert.equal(participantStatusForSession("live"), "active");
  assert.equal(participantStatusForSession("paused"), "active");
});

test("admission prefers an active registration, then explicit walk-in, then rejects", () => {
  const identity = { rollNumber: "R1", fullName: "Ada" };
  assert.deepEqual(decideParticipantAdmission(identity, { id: "p1" }, { status: "active" }), {
    kind: "eligible",
    walkIn: false,
    createProfile: false,
    ensureRegistration: false,
  });
  assert.deepEqual(decideParticipantAdmission(identity, { id: "p1" }, null), {
    kind: "eligible",
    walkIn: true,
    createProfile: false,
    ensureRegistration: true,
  });
  assert.deepEqual(decideParticipantAdmission(identity, { id: "p1" }, { status: "cancelled" }), {
    kind: "eligible",
    walkIn: true,
    createProfile: false,
    ensureRegistration: true,
  });
  assert.deepEqual(decideParticipantAdmission(identity, null, null), {
    kind: "eligible",
    walkIn: true,
    createProfile: true,
    ensureRegistration: true,
  });
  assert.deepEqual(decideParticipantAdmission({ rollNumber: "R1" }, { id: "p1" }, null), {
    kind: "not_registered",
  });
  assert.deepEqual(decideParticipantAdmission({ rollNumber: "R1" }, null, null), {
    kind: "not_registered",
  });
});

// --- Route behavior (source assertions; no live DB in this environment) ---

test("participant route is admin-only before any data access or body validation", () => {
  assert.ok(route.includes("export async function POST"), "route exports POST");
  const auth = route.indexOf("const admin = await requireAdmin();");
  const body = route.indexOf("request.json");
  const db = route.indexOf("await prisma.session.findUnique");
  assert.ok(auth !== -1, "route calls requireAdmin");
  assert.ok(body !== -1 && auth < body, "auth call precedes body validation");
  assert.ok(db !== -1 && auth < db, "auth call precedes any data access");
  assert.match(route, /params: Promise<\{ id: string \}>/, "dynamic params are async in Next.js 16");
  assert.ok(route.includes("await params"), "params awaited before use");
});

test("participant route enforces the design rejection contract", () => {
  assert.ok(route.includes("status: 400"), "malformed identity is 400");
  assert.ok(route.includes("Not registered for this event"), "unregistered identity error message");
  assert.ok(route.includes('code: "NOT_REGISTERED"') && route.includes("status: 403"), "NOT_REGISTERED is 403");
  assert.ok(route.includes("Session not found") && route.includes("status: 404"), "unknown session is 404");
  assert.ok(route.includes('code: "SESSION_ENDED"') && route.includes("status: 409"), "ended session is 409");
});

test("participant route keeps registration and participant rows separate and idempotent", () => {
  assert.ok(route.includes("eventRegistration.findUnique"), "checks the event registration");
  assert.ok(route.includes("eventRegistration.create"), "creates an active registration for walk-ins");
  assert.ok(route.includes("eventRegistration.update"), "reactivates a cancelled registration");
  assert.ok(route.includes("sessionParticipant.findUnique"), "checks for an existing session participant");
  assert.ok(route.includes("sessionParticipant.create"), "creates a session participant row");
  assert.ok(route.includes('duplicate: true') && route.includes("status: 200"), "duplicates return 200 with duplicate flag");
  assert.ok(route.includes("P2002"), "concurrent duplicate create is handled idempotently");
  assert.ok(!route.includes("createMany"), "no bulk add path");
  assert.ok(!route.includes("createManyAndReturn"), "no bulk add path");
});

test("participant route reuses the walk-in identity pattern", () => {
  assert.ok(route.includes("walkIn: true") && route.includes("emailVerified: true"), "walk-in user flags");
  assert.ok(route.includes("user.findUnique") && route.includes("user.create"), "walk-in user reused by roll number");
  assert.ok(route.includes("playerProfile.create"), "walk-in profile created");
});

test("P2002 on walk-in user creation reuses the concurrent user", () => {
  const start = route.indexOf("if (!user) {", route.indexOf("decision.createProfile"));
  const end = route.indexOf("if (decision.ensureRegistration)", start);
  assert.ok(start !== -1 && end > start, "walk-in user creation block located");
  const block = route.slice(start, end);
  assert.ok(block.includes("user.create"), "walk-in user creation is attempted");
  assert.ok(block.includes("catch (error)") && block.includes("isUniqueViolation(error)"), "only unique violations are recovered");
  assert.ok(block.includes("user.findUnique({ where: { rollNumber: identity.rollNumber } })"), "re-fetch by roll number");
  assert.ok(block.includes("user.findUnique({ where: { email } })"), "fall back to the derived email");
  assert.ok(block.includes("if (!user) throw error;"), "non-recoverable failures still surface");
  assert.ok(!block.includes("auditLog"), "race recovery writes no audit");
});

test("P2002 on registration creation re-fetches by the compound key", () => {
  const start = route.indexOf("if (decision.ensureRegistration)");
  const end = route.indexOf("const status = participantStatusForSession", start);
  assert.ok(start !== -1 && end > start, "registration creation block located");
  const block = route.slice(start, end);
  assert.ok(block.includes("eventRegistration.create"), "registration creation is attempted");
  assert.ok(block.includes("catch (error)") && block.includes("isUniqueViolation(error)"), "only unique violations are recovered");
  assert.ok(block.includes("eventRegistration.findUnique"), "the concurrent registration is re-fetched");
  assert.ok(
    block.includes("eventId_playerId: { eventId: session.eventId, playerId: profile!.id }"),
    "re-fetch uses the (eventId, playerId) compound key",
  );
  assert.ok(block.includes("if (!existingRegistration) throw error;"), "non-recoverable failures still surface");
  assert.ok(!block.includes("auditLog"), "race recovery writes no audit");
});

test("participant route writes the audited admission with session-scoped entity id", () => {
  assert.ok(route.includes('"session.participant.add"'), "audit action matches the design");
  assert.ok(
    route.includes('auditLog(admin.user.id, "session.participant.add", "SessionParticipant", id'),
    "audit entityId is the session so monitor activity can show it",
  );
  for (const key of ["sessionId", "playerId", "actorId", "walkIn", "status"]) {
    assert.ok(route.includes(`${key}:`), `audit metadata includes ${key}`);
  }
  const audit = route.indexOf("session.participant.add");
  const duplicate = route.indexOf("duplicate: true");
  assert.ok(duplicate !== -1 && duplicate < audit, "duplicate short-circuits before the audit write");
});

test("monitor activity already exposes session-scoped AuditLog entries", () => {
  assert.ok(
    monitor.includes('db.auditLog.findMany({ where: { entityId: sessionId }'),
    "monitor reads audits by session id without a new data shape",
  );
  assert.ok(monitor.includes('kind: "audit"'), "monitor emits the existing audit activity kind");
  assert.ok(controlRoom.includes("ev.kind"), "control room renders activity kinds including audit");
});

// --- Control-room UI markers ---

test("control room has an explicit one-at-a-time add-participant form", () => {
  assert.ok(controlRoom.includes("/participants"), "form targets the dedicated participant endpoint");
  assert.ok(controlRoom.includes('name="rollNumber"'), "form accepts a roll number");
  assert.ok(controlRoom.includes('name="fullName"'), "form accepts an explicit walk-in name");
  assert.ok(controlRoom.includes('name="year"'), "form accepts a year");
  assert.ok(controlRoom.includes("Add participant"), "form has a visible submit label");
  assert.ok(!controlRoom.includes("bulk"), "no bulk admission UI");
});

test("control room shows add success and error results and refreshes the monitor", () => {
  assert.ok(controlRoom.includes("fetchData()"), "successful add refreshes waiting/active tables");
  assert.ok(controlRoom.includes("duplicate"), "duplicate result is visible to the operator");
  assert.ok(controlRoom.includes("addResult") && controlRoom.includes("addError"), "result and error state are displayed");
  assert.ok(controlRoom.includes("res.ok") && controlRoom.includes("await res.json()"), "endpoint response is checked and parsed");
  assert.ok(controlRoom.includes("participants?.waiting"), "waiting bucket stays separate");
  assert.ok(controlRoom.includes("participants?.active"), "active bucket stays separate");
});
