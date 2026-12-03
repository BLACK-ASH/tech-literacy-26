import assert from "node:assert/strict";
import test from "node:test";
import {
  EVENT_DATE,
  INTRO_HEADLINE,
  FINAL_CTA_HEADLINE,
  TAGLINE,
  NAV_LINKS,
  FEATURED_EVENT_SLUGS,
  featuredEvents,
  scheduleRows,
} from "../lib/home-content";
import { CONFIRMED_EVENTS } from "../lib/event-seed-data";

test("home content uses the approved copy and navigation destinations", () => {
  assert.equal(EVENT_DATE, "2 December 2026");
  assert.equal(INTRO_HEADLINE, "ONE DAY. SEVEN CHALLENGES. ENDLESS POSSIBILITIES.");
  assert.equal(FINAL_CTA_HEADLINE, "YOUR NEXT CHALLENGE STARTS HERE.");
  assert.equal(TAGLINE, "EXPLORE. BUILD. COMPETE.");
  assert.deepEqual(
    NAV_LINKS.map((link) => link.href),
    ["/", "/events", "/schedule", "/results", "/about", "/contact"],
  );
});

test("homepage content helpers derive featured events and schedule from confirmed data", () => {
  assert.deepEqual(FEATURED_EVENT_SLUGS, ["code-rush", "bug-hunt", "tech-quiz-arena", "keyboard-ninjas"]);
  assert.deepEqual(featuredEvents(CONFIRMED_EVENTS).map((event) => event.slug), FEATURED_EVENT_SLUGS);
  assert.deepEqual(
    scheduleRows(CONFIRMED_EVENTS).map((row) => row.duration),
    ["30 minutes", "30 minutes", "30 minutes", "30 minutes", "30 minutes", "1 day + 30 minutes", "Expected 30 min"],
  );
  assert.deepEqual(
    scheduleRows(CONFIRMED_EVENTS).map((row) => row.meta),
    [
      "Individual · Digital Arena",
      "Individual · Digital Arena",
      "Individual · Digital Arena",
      "Individual · Digital Arena",
      "Individual · Offline competition and judging",
      "Individual or team of 2–4 · Offline competition and judging",
      "Teams · Indoor treasure hunt — computer lab",
    ],
  );
  assert.deepEqual(
    scheduleRows(CONFIRMED_EVENTS).map((row) => row.name),
    CONFIRMED_EVENTS.map((event) => event.name),
  );
});
