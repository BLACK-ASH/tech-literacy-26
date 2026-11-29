import assert from "node:assert/strict";
import test from "node:test";
import { CONFIRMED_EVENTS } from "../lib/event-seed-data";

test("confirmed event seed data matches the approved event catalogue", () => {
  assert.equal(CONFIRMED_EVENTS.length, 6);
  assert.deepEqual(
    CONFIRMED_EVENTS.map((event) => event.slug),
    ["code-rush", "bug-hunt", "tech-quiz-arena", "keyboard-ninjas", "ui-battle", "lackathon"],
  );
  assert.deepEqual(
    CONFIRMED_EVENTS.map((event) => event.name),
    ["Code Rush", "Bug Hunt", "Tech Quiz Arena", "Keyboard Ninjas", "UI Battle", "Hackathon — Lackathon"],
  );
  assert.deepEqual(
    CONFIRMED_EVENTS.map((event) => event.durationMinutes),
    [30, 30, 30, 30, 30, 1470],
  );
  assert.deepEqual(
    CONFIRMED_EVENTS.map((event) => event.mode),
    [
      "Digital Arena",
      "Digital Arena",
      "Digital Arena",
      "Digital Arena",
      "Offline competition and judging",
      "Offline competition and judging",
    ],
  );
  assert.deepEqual(
    CONFIRMED_EVENTS.map((event) => event.participationType),
    [
      "Individual",
      "Individual",
      "Individual",
      "Individual",
      "Individual",
      "Individual or team of 2–4",
    ],
  );
  assert.ok(CONFIRMED_EVENTS.every((event) => event.published));
});
