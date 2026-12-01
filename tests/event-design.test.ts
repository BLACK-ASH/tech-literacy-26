import assert from "node:assert/strict";
import test from "node:test";
import { EVENT_DESIGNS, eventAccentStyle, getEventDesign } from "../lib/event-design";

test("event visuals use seven authored identities in the approved order", () => {
  assert.deepEqual(
    EVENT_DESIGNS.map((design) => design.slug),
    ["code-rush", "bug-hunt", "tech-quiz-arena", "keyboard-ninjas", "ui-battle", "lackathon", "codequest"],
  );
  assert.deepEqual(
    EVENT_DESIGNS.map((design) => design.number),
    ["01", "02", "03", "04", "05", "06", "07"],
  );
  assert.deepEqual(
    EVENT_DESIGNS.map((design) => design.tagline),
    [
      "Think fast. Write code. Beat the clock.",
      "Find the problem. Fix the code. Prove your skills.",
      "Test your technical knowledge under pressure.",
      "Speed, precision and accuracy. Every keystroke counts.",
      "Turn creativity into an interface.",
      "Build an idea. Create a solution. Present your innovation.",
      "Follow the clues. Crack the code. Pass the relay.",
    ],
  );
  assert.equal(new Set(EVENT_DESIGNS.map((design) => design.accent)).size, 7);
  assert.equal(new Set(EVENT_DESIGNS.map((design) => design.art)).size, 7);
  assert.equal(new Set(EVENT_DESIGNS.map((design) => design.detail)).size, 7);
});

test("event accent style exposes per-event css custom properties", () => {
  const design = getEventDesign("code-rush");
  assert.ok(design);
  const style = eventAccentStyle(design) as Record<string, string>;
  assert.equal(style["--event-accent"], "#66E0FF");
  assert.ok(style["--event-accent-soft"].startsWith("rgb("));
});
