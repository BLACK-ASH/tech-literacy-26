import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CONFIRMED_EVENTS } from "../lib/event-seed-data";
import { EVENT_DESIGNS } from "../lib/event-design";
import { EVENT_DATE, TAGLINE, formatDuration } from "../lib/home-content";
import { EventsIndex } from "../components/public/events-index";

test("events index shows an editorial hero and seven canonical program rows", () => {
  const html = renderToStaticMarkup(createElement(EventsIndex, { events: CONFIRMED_EVENTS }));

  assert.ok(html.includes('data-page="events-index"'));
  assert.ok(html.includes("events-index__hero"));
  assert.ok(html.includes("EVENTS"));
  assert.ok(html.includes(EVENT_DATE));
  assert.ok(html.includes(TAGLINE));
  assert.ok(html.includes("Each event has its own detail page."));

  const positions = EVENT_DESIGNS.map((design) => {
    const event = CONFIRMED_EVENTS.find((candidate) => candidate.slug === design.slug)!;
    const row = html.indexOf(`data-event-row="${design.slug}"`);
    assert.ok(row >= 0, `missing row for ${design.slug}`);
    assert.ok(html.includes(design.number), `missing number for ${design.slug}`);
    assert.ok(html.includes(event.name));
    assert.ok(html.includes(event.category));
    assert.ok(html.includes(event.description));
    assert.ok(html.includes(formatDuration(event.durationMinutes)));
    assert.ok(html.includes(event.participationType));
    assert.ok(html.includes(event.mode));
    assert.ok(html.includes(`href="/events/${event.slug}"`));
    assert.ok(html.includes(`data-art="${design.slug}"`));
    assert.ok(html.includes(`data-accent="${design.accent}"`));
    return row;
  });

  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal((html.match(/data-event-row="/g) ?? []).length, 7);
});

test("events index omits rows for events that are not supplied", () => {
  const html = renderToStaticMarkup(
    createElement(EventsIndex, { events: [CONFIRMED_EVENTS[0]] }),
  );

  assert.equal((html.match(/data-event-row="/g) ?? []).length, 1);
  assert.ok(!html.includes("Bug Hunt"));
  assert.ok(!html.includes("data-event-row=\"bug-hunt\""));
});
