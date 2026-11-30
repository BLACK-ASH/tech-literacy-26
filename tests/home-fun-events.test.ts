import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FunEventsSection } from "../components/public/home-sections/fun-events-section";
import {
  FUN_EVENTS_BODY,
  FUN_EVENTS_EYEBROW,
  FUN_EVENTS_HEADLINE,
  FUN_EVENTS_NUDGE,
} from "../lib/home-content";

test("fun events section invites CODEQUEST participation without registration", () => {
  const html = renderToStaticMarkup(createElement(FunEventsSection));

  assert.match(html, /data-section="fun-events"/);
  assert.match(html, /id="fun-events-title"/);
  assert.match(html, /aria-labelledby="fun-events-title"/);
  assert.equal(FUN_EVENTS_EYEBROW, "NO REGISTRATION. JUST BE PRESENT.");
  assert.equal(FUN_EVENTS_HEADLINE, "CODEQUEST — TECH TREASURE RELAY");
  assert.equal(
    FUN_EVENTS_BODY,
    "A team-based indoor treasure hunt in the computer lab. Find clues, decode puzzles and pass the relay to your teammates. No registration — just show up and join in.",
  );
  assert.equal(FUN_EVENTS_NUDGE, "Bring your curiosity. Take a turn. Solve it together.");
  for (const copy of [FUN_EVENTS_EYEBROW, FUN_EVENTS_HEADLINE, FUN_EVENTS_BODY, FUN_EVENTS_NUDGE]) {
    assert.ok(html.includes(copy), `missing copy: ${copy}`);
  }
  assert.ok(!html.includes('href="/register"'));
  assert.ok(!html.includes('href="/events/'));
  assert.ok(!html.includes("Register"));
  assert.ok(!html.includes("Sign up"));
});
