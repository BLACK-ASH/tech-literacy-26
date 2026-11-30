import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function source(path: string) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

const arenaPages = [
  "app/arena/[sessionId]/page.tsx",
  "app/quiz/[sessionId]/page.tsx",
  "app/typing/[sessionId]/page.tsx",
];

const arenaSources = [
  "app/join/page.tsx",
  ...arenaPages,
  "components/arena-client.tsx",
  "components/quiz-client.tsx",
  "components/typing-client.tsx",
  "components/session-guard.tsx",
];

test("arena pages use the shared stage and resolve event accents", () => {
  for (const path of ["app/join/page.tsx", ...arenaPages]) {
    assert.match(source(path), /app-stage--arena/, `${path} is missing the arena stage class`);
  }
  for (const path of arenaPages) {
    const code = source(path);
    assert.match(code, /slug:\s*true/, `${path} does not load the event slug`);
    assert.match(code, /getEventDesign\(/, `${path} does not resolve an event design`);
    assert.match(code, /eventAccentStyle\(/, `${path} does not apply the event accent`);
  }
});

test("arena console adds no motion library", () => {
  for (const path of arenaSources) {
    assert.doesNotMatch(source(path), /from ["']gsap/, `${path} must not import gsap`);
  }
});

test("session guard dialogs use the stage dialog treatment", () => {
  assert.match(source("components/session-guard.tsx"), /app-stage__dialog/);
});

test("arena clients keep their interaction behavior markers", () => {
  assert.match(source("components/arena-client.tsx"), /@monaco-editor\/react/);
  assert.match(source("components/arena-client.tsx"), /\/api\/arena\//);
  assert.match(source("components/arena-client.tsx"), /registerDraftFlush/);
  assert.match(source("components/quiz-client.tsx"), /\/api\/arena\//);
  assert.match(source("components/quiz-client.tsx"), /Final Submit/);
  assert.match(source("components/typing-client.tsx"), /\/api\/arena\//);
  assert.match(source("components/typing-client.tsx"), /registerDraftFlush/);
  assert.match(source("components/typing-client.tsx"), /<textarea/);
  assert.match(source("components/session-guard.tsx"), /setInterval/);
});
