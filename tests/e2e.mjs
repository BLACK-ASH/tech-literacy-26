import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();
const base = process.env.E2E_BASE_URL || "http://localhost:3001";
const headers = { Origin: base, "Content-Type": "application/json" };

function cookie(res) {
  return (res.headers.getSetCookie?.() || [])
    .map((c) => c.split(";")[0])
    .join("; ");
}

async function signup(email, extra) {
  const res = await fetch(`${base}/api/auth/sign-up/email`, {
    method: "POST",
    headers,
    body: JSON.stringify({ email, password: "password123", name: extra.playerName, ...extra }),
  });
  return res;
}

async function signin(email) {
  const res = await fetch(`${base}/api/auth/sign-in/email`, {
    method: "POST",
    headers,
    body: JSON.stringify({ email, password: "password123" }),
  });
  if (!res.ok) throw new Error(`sign-in failed ${email}: ${res.status} ${await res.text()}`);
  return cookie(res);
}

async function api(path, method, ck, body) {
  const res = await fetch(`${base}${path}`, {
    method: method || "GET",
    headers: { ...headers, ...(ck ? { Cookie: ck } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, json };
}

const uniq = Math.random().toString(36).slice(2, 8);
const adminEmail = `m8admin-${uniq}@test.com`;
const aEmail = `m8a-${uniq}@test.com`;
const bEmail = `m8b-${uniq}@test.com`;

const homeRes = await fetch(`${base}/`);
assert.equal(homeRes.status, 200);
const homeHtml = await homeRes.text();
assert.deepEqual(
  [...homeHtml.matchAll(/data-section="([^"]+)"/g)].map((match) => match[1]),
  ["hero", "intro", "event-code-rush", "event-bug-hunt", "event-tech-quiz-arena", "event-keyboard-ninjas", "event-ui-battle", "event-lackathon", "event-codequest", "fun-events", "schedule", "cta", "footer"],
);
for (const copy of [
  "2 December 2026",
  "MORE FUN AFTER THE MAIN EVENTS.",
  "ONE DAY. SEVEN CHALLENGES. ENDLESS POSSIBILITIES.",
  "YOUR NEXT CHALLENGE STARTS HERE.",
  "EXPLORE. BUILD. COMPETE.",
  "Code Rush", "Bug Hunt", "Tech Quiz Arena", "Keyboard Ninjas", "UI Battle", "Hackathon — Lackathon", "CODEQUEST — Tech Treasure Relay",
  "Think fast. Write code. Beat the clock.",
  "Find the problem. Fix the code. Prove your skills.",
  "Test your technical knowledge under pressure.",
  "Speed, precision and accuracy. Every keystroke counts.",
  "Turn creativity into an interface.",
  "Build an idea. Create a solution. Present your innovation.",
]) assert.ok(homeHtml.includes(copy), `homepage is missing: ${copy}`);
for (const href of ["/register", "/events", "/schedule", "/results", "/login"]) {
  assert.ok(homeHtml.includes(`href="${href}"`), `homepage is missing link: ${href}`);
}
for (const href of ["/about", "/contact"]) {
  assert.ok(!homeHtml.includes(`href="${href}"`), `homepage still links to ${href}`);
}
for (const slug of ["code-rush", "bug-hunt", "tech-quiz-arena", "keyboard-ninjas", "ui-battle", "lackathon", "codequest"]) {
  assert.ok(homeHtml.includes(`href="/events/${slug}"`), `homepage is missing detail link: ${slug}`);
}
assert.deepEqual(
  await Promise.all(["/about", "/contact"].map((path) => fetch(`${base}${path}`).then((r) => r.status))),
  [404, 404],
);

const eventsRes = await fetch(`${base}/events`);
assert.equal(eventsRes.status, 200);
const eventsHtml = await eventsRes.text();
assert.ok(eventsHtml.includes('data-page="events-index"'), "events page is missing its editorial index");
for (const slug of ["code-rush", "bug-hunt", "tech-quiz-arena", "keyboard-ninjas", "ui-battle", "lackathon", "codequest"]) {
  assert.ok(eventsHtml.includes(`data-event-row="${slug}"`), `events page is missing row: ${slug}`);
}

const detailSlugs = ["code-rush", "bug-hunt", "tech-quiz-arena", "keyboard-ninjas", "ui-battle", "lackathon", "codequest"];
const detailEvents = await p.event.findMany({ where: { slug: { in: detailSlugs } } });
assert.equal(detailEvents.length, detailSlugs.length);
function durationText(minutes) {
  if (minutes < 60) return `${minutes} minutes`;
  const days = Math.floor(minutes / 1440);
  const rest = minutes % 1440;
  return rest > 0 ? `${days} day + ${rest} minutes` : `${days} day`;
}
for (const detailEvent of detailEvents) {
  const res = await fetch(`${base}/events/${detailEvent.slug}`);
  assert.equal(res.status, 200, `detail page failed: ${detailEvent.slug}`);
  const html = await res.text();
  for (const copy of [
    `data-detail="${detailEvent.slug}"`,
    detailEvent.name,
    detailEvent.description,
    (detailEvent.slug === "codequest" ? "Expected 30 min" : durationText(detailEvent.durationMinutes)),
    "Login to register",
  ]) assert.ok(html.includes(copy), `detail page ${detailEvent.slug} is missing: ${copy}`);
}

await signup(adminEmail, { playerName: "M8Admin", fullName: "M8 Admin", year: "2026", rollNumber: `M8ADM${uniq}` });
await signup(aEmail, { playerName: "Alpha", fullName: "Alpha Player", year: "2026", rollNumber: `M8A${uniq}` });
await signup(bEmail, { playerName: "Beta", fullName: "Beta Player", year: "2026", rollNumber: `M8B${uniq}` });
for (const email of [adminEmail, aEmail, bEmail]) {
  const exists = await p.user.findUnique({ where: { email }, select: { id: true } });
  assert.ok(exists, `signup did not create user: ${email}`);
}
await p.user.update({ where: { email: adminEmail }, data: { emailVerified: true, role: "admin" } });
await p.user.updateMany({ where: { email: { in: [aEmail, bEmail] } }, data: { emailVerified: true } });

for (const [email, roll, name] of [[aEmail, `M8A${uniq}`, "Alpha"], [bEmail, `M8B${uniq}`, "Beta"]]) {
  const user = await p.user.findUnique({ where: { email } });
  await p.playerProfile.create({
    data: { userId: user.id, fullName: `${name} Player`, playerName: name, year: "2026", rollNumber: roll },
  });
}

const adminCk = await signin(adminEmail);
const aCk = await signin(aEmail);
const bCk = await signin(bEmail);

const event = await p.event.create({
  data: {
    slug: `m8-event-${uniq}`,
    name: "M8 Test Event",
    category: "Code",
    mode: "online",
    participationType: "individual",
    durationMinutes: 5,
    description: "test",
    rules: "",
    instructions: "",
    scoringConfig: { create: { penaltyPerFailure: 2, quizNegativeMarking: 0, timeTieBreak: "asc", leaderboardVisible: true } },
  },
});
for (const roll of [`M8A${uniq}`, `M8B${uniq}`]) {
  const profile = await p.playerProfile.findUnique({ where: { rollNumber: roll } });
  await p.eventRegistration.create({ data: { eventId: event.id, playerId: profile.id, status: "active" } });
}

const challenge = await p.challenge.create({
  data: {
    eventId: event.id,
    type: "code",
    title: "Sum",
    description: "test",
    points: 100,
    content: {},
    testCases: { create: [{ kind: "hidden", input: "1", expectedOutput: "1" }, { kind: "hidden", input: "2", expectedOutput: "2" }] },
  },
});
const question = await p.quizQuestion.create({
  data: { eventId: event.id, text: "2+2?", options: ["3", "4"], correctOption: "4", points: 5 },
});
const passage = await p.typingPassage.create({ data: { eventId: event.id, text: "hello world" } });

const session = await p.session.create({
  data: {
    eventId: event.id,
    passCode: randomBytes(4).toString("hex").toUpperCase(),
    durationSeconds: 300,
    remainingSeconds: 300,
    status: "created",
    createdBy: (await p.user.findUnique({ where: { email: adminEmail } })).id,
  },
});

const started = await api(`/api/admin/sessions/${session.id}/start`, "POST", adminCk);
assert.equal(started.json.session?.status, "live");
const ja = await api("/api/sessions/join", "POST", aCk, { passCode: session.passCode });
const jb = await api("/api/sessions/join", "POST", bCk, { passCode: session.passCode });
assert.equal(ja.status, 200);
assert.equal(jb.status, 200);
const pa = ja.json.participant.id;
const pb = jb.json.participant.id;

// A participant terminated by anti-cheat must not be able to act or be reactivated by loading the arena.
await p.sessionParticipant.update({ where: { id: pb }, data: { status: "terminated", terminatedReason: "anti-cheat" } });
const terminatedTyping = await api(`/api/arena/${session.id}/typing/submit`, "POST", bCk, {
  passageId: passage.id, typedText: "x", errors: 1, timeMs: 1000,
});
assert.equal(terminatedTyping.status, 409);
const terminatedQuiz = await api(`/api/arena/${session.id}/quiz/submit`, "POST", bCk, {
  answers: { [question.id]: "4" },
});
assert.equal(terminatedQuiz.status, 409);
await fetch(`${base}/arena/${session.id}`, { headers: { Cookie: bCk } });
assert.equal((await p.sessionParticipant.findUnique({ where: { id: pb } })).status, "terminated");
await p.sessionParticipant.update({ where: { id: pb }, data: { status: "active", terminatedReason: null } });

// Arena actions are limited per participant, not per session path.
for (let i = 0; i < 5; i++) {
  const sent = await api(`/api/arena/${session.id}/typing/submit`, "POST", aCk, {
    passageId: passage.id, typedText: "x", errors: 1, timeMs: 1000,
  });
  assert.equal(sent.status, 200);
}
const rateLimited = await api(`/api/arena/${session.id}/typing/submit`, "POST", aCk, {
  passageId: passage.id, typedText: "x", errors: 1, timeMs: 1000,
});
assert.equal(rateLimited.status, 429);

const mkSub = (participantId, passedTests, key) => p.submission.create({
  data: {
    sessionId: session.id, participantId, challengeId: challenge.id,
    languageId: "javascript", code: "x", kind: "submit", status: "completed",
    passedTests, totalTests: 2, scoreDelta: 0, completedAt: new Date(), idempotencyKey: key,
  },
});
await mkSub(pa, 2, `m8-perfect-${uniq}`);
await mkSub(pa, 0, `m8-fail-${uniq}`);
await mkSub(pb, 1, `m8-partial-${uniq}`);
await p.quizAttempt.create({
  data: { sessionId: session.id, participantId: pa, answers: { [question.id]: "4" }, score: 5, finalizedReason: "manual" },
});
await p.typingAttempt.create({
  data: { sessionId: session.id, participantId: pa, passageId: (await p.typingPassage.findFirst({ where: { eventId: event.id } })).id, typedText: "hello world", wpm: 30, accuracy: 100, timeMs: 2000, passageCompleted: true },
});

const stopped = await api(`/api/admin/sessions/${session.id}/stop`, "POST", adminCk);
assert.equal(stopped.json.session?.status, "ended");

const results = await p.result.findMany({
  where: { sessionId: session.id },
  include: { participant: { include: { player: true } } },
  orderBy: { rank: "asc" },
});
assert.deepEqual(results.map((r) => ({ name: r.participant.player.playerName, score: r.totalScore, rank: r.rank, status: r.status })), [
  { name: "Alpha", score: 133, rank: 1, status: "pending" },
  { name: "Beta", score: 48, rank: 2, status: "pending" },
]);

const beforePublish = await api("/api/results");
assert.equal(beforePublish.json.results?.length, 0);
const lbVisible = await api(`/api/leaderboard?eventId=${event.id}`);
assert.equal(lbVisible.status, 200);
assert.deepEqual(lbVisible.json.leaderboard, []);
await p.scoringConfig.update({ where: { eventId: event.id }, data: { leaderboardVisible: false } });
const lbHidden = await api(`/api/leaderboard?eventId=${event.id}`);
assert.equal(lbHidden.status, 403);
await p.scoringConfig.update({ where: { eventId: event.id }, data: { leaderboardVisible: true } });

for (const r of results) {
  const published = await api(`/api/admin/results/${r.id}`, "PATCH", adminCk, { status: "published", remarks: "ok" });
  assert.equal(published.json.result?.status, "published");
}
const publishedLeaderboard = await api(`/api/leaderboard?eventId=${event.id}`);
assert.deepEqual(publishedLeaderboard.json.leaderboard?.map((r) => r.playerName), ["Alpha", "Beta"]);
const afterPublish = await api("/api/results");
assert.deepEqual(afterPublish.json.results?.map((r) => ({ name: r.playerName, score: r.totalScore })), [
  { name: "Alpha", score: 133 },
  { name: "Beta", score: 48 },
]);
const keys = Object.keys(afterPublish.json.results?.[0] || {});
assert.ok(!keys.some((k) => /email|user|role/i.test(k)));

const pages = await Promise.all([
  fetch(`${base}/admin/results`, { headers: { Cookie: adminCk } }),
  fetch(`${base}/leaderboard?eventId=${event.id}`),
  fetch(`${base}/results`),
]);
assert.deepEqual(pages.map((r) => r.status), [200, 200, 200]);

await p.event.delete({ where: { id: event.id } });
for (const email of [adminEmail, aEmail, bEmail]) {
  const user = await p.user.findUnique({ where: { email } });
  if (user) {
    await p.playerProfile.deleteMany({ where: { userId: user.id } });
    await p.user.delete({ where: { id: user.id } }).catch(() => undefined);
  }
}
console.log("E2E passed: homepage, session, scoring, review, leaderboard, publication, pages");
await p.$disconnect();
