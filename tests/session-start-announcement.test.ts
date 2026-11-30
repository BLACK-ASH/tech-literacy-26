import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { CONFIRMED_EVENTS } from "../lib/event-seed-data";
import {
  buildStartAnnouncement,
  writeStartAnnouncement,
} from "../lib/session-start-announcement";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

const ACTIONS = read("app/admin/actions.ts");
const START_ROUTE = read("app/api/admin/sessions/[id]/start/route.ts");
const RESUME_ROUTE = read("app/api/admin/sessions/[id]/resume/route.ts");

function functionBody(source: string, signature: string): string {
  const start = source.indexOf(signature);
  assert.notEqual(start, -1, `missing ${signature}`);
  const signatureEnd = source.indexOf(") {", start);
  assert.notEqual(signatureEnd, -1, `missing function body for ${signature}`);
  const brace = signatureEnd + 2;
  let depth = 0;
  for (let i = brace; i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}") {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`unbalanced body for ${signature}`);
}

test("start announcement builder uses the exact session-scoped id and message", () => {
  const canonical = CONFIRMED_EVENTS[0];
  assert.deepEqual(buildStartAnnouncement("s1", canonical.slug, canonical.name), {
    id: `start:s1:${canonical.slug}`,
    sessionId: "s1",
    message: `Session started for ${canonical.name}`,
  });
  for (const event of CONFIRMED_EVENTS) {
    assert.deepEqual(buildStartAnnouncement("session-42", event.slug, event.name), {
      id: `start:session-42:${event.slug}`,
      sessionId: "session-42",
      message: `Session started for ${event.name}`,
    });
  }
});

test("writer is idempotent against an id-keyed announcement store", async () => {
  type Row = { id: string; sessionId: string; message: string };
  const store = new Map<string, Row>();
  let creates = 0;
  let updates = 0;
  const fakeTx = {
    sessionAnnouncement: {
      async upsert(args: {
        where: { id: string };
        create: Row;
        update: Record<string, never>;
      }) {
        const existing = store.get(args.where.id);
        if (existing) {
          updates++;
          assert.deepEqual(args.update, {});
          assert.equal(args.create.message, existing.message, "retry must not change the message");
          return existing;
        }
        creates++;
        store.set(args.create.id, args.create);
        return args.create;
      },
    },
  };
  const tx = fakeTx as unknown as Parameters<typeof writeStartAnnouncement>[0];
  const announcement = buildStartAnnouncement("s1", "code-rush", "Code Rush");
  await writeStartAnnouncement(tx, announcement);
  await writeStartAnnouncement(tx, buildStartAnnouncement("s1", "code-rush", "Code Rush"));

  assert.equal(creates, 1);
  assert.equal(updates, 1);
  assert.equal(store.size, 1);
  assert.deepEqual(store.get("start:s1:code-rush"), announcement);
});

test("server action guards start before writing the announcement in the same transaction", () => {
  const body = functionBody(ACTIONS, "export async function startSessionAction");
  const guard = body.indexOf('if (session.status !== "created" && session.status !== "waiting")');
  const liveGuard = body.indexOf("Another session is already live for this event");
  const tx = body.indexOf("$transaction");
  const write = body.indexOf("writeStartAnnouncement(");
  assert.ok(guard !== -1 && liveGuard !== -1 && tx !== -1 && write !== -1, "guards, transaction and writer must exist");
  assert.ok(guard < write, "status guard must run before the announcement write");
  assert.ok(liveGuard < write, "live-session guard must run before the announcement write");
  assert.ok(tx < write, "announcement write must be inside the start transaction");
  assert.ok(body.includes("include: { event: true }"), "start must load the event for the announcement");
  assert.ok(body.includes("session.event.slug"), "announcement id must use the event slug");
  assert.ok(body.includes("session.event.name"), "announcement message must use the event name");
  assert.ok(body.includes('status: "live"'), "start must transition the session to live");
  assert.ok(ACTIONS.includes('auditLog(admin.user.id, "session.start", "Session", id, {})'));
  assert.ok(ACTIONS.includes('revalidatePath("/admin/sessions")'));
});

test("start API route guards start before writing the announcement in the same transaction", () => {
  const body = functionBody(START_ROUTE, "export async function POST");
  const guard = body.indexOf('if (session.status !== "created" && session.status !== "waiting")');
  const liveGuard = body.indexOf("Another session is already live for this event");
  const tx = body.indexOf("$transaction");
  const write = body.indexOf("writeStartAnnouncement(");
  assert.ok(guard !== -1 && liveGuard !== -1 && tx !== -1 && write !== -1, "guards, transaction and writer must exist");
  assert.ok(guard < write, "status guard must run before the announcement write");
  assert.ok(liveGuard < write, "live-session guard must run before the announcement write");
  assert.ok(tx < write, "announcement write must be inside the start transaction");
  assert.ok(body.includes("include: { event: true }"), "start must load the event for the announcement");
  assert.ok(body.includes("session.event.slug"), "announcement id must use the event slug");
  assert.ok(body.includes("session.event.name"), "announcement message must use the event name");
  assert.ok(body.includes('status: "live"'), "start must transition the session to live");
  assert.ok(body.includes('auditLog(admin.user.id, "session.start", "Session", id, {})'));
});

test("resume route creates no start announcement", () => {
  for (const marker of ["writeStartAnnouncement", "buildStartAnnouncement", "sessionAnnouncement", "start:"]) {
    assert.ok(!RESUME_ROUTE.includes(marker), `resume must not contain ${marker}`);
  }
});
