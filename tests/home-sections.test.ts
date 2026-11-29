import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CONFIRMED_EVENTS } from "../lib/event-seed-data";
import { EVENT_DATE, INTRO_HEADLINE, TAGLINE } from "../lib/home-content";
import { HomeHero } from "../components/public/home-hero";
import { HomeIntro } from "../components/public/home-intro";
import { HomeEventGrid } from "../components/public/home-event-grid";
import { HomeSchedule } from "../components/public/home-schedule";

test("homepage sections render approved copy and working event links", () => {
  const hero = renderToStaticMarkup(createElement(HomeHero));
  assert.ok(hero.includes(EVENT_DATE));
  assert.ok(hero.includes('href="/register"'));
  assert.ok(hero.includes('href="/events"'));

  const intro = renderToStaticMarkup(createElement(HomeIntro));
  assert.ok(intro.includes(INTRO_HEADLINE));
  assert.ok(intro.includes(TAGLINE));

  const grid = renderToStaticMarkup(createElement(HomeEventGrid, { events: CONFIRMED_EVENTS }));
  for (const event of CONFIRMED_EVENTS) {
    assert.ok(grid.includes(event.name));
    assert.ok(grid.includes(`href="/events/${event.slug}"`));
  }

  const schedule = renderToStaticMarkup(createElement(HomeSchedule, { events: CONFIRMED_EVENTS }));
  assert.ok(schedule.includes("1 day + 30 minutes"));
  assert.ok(schedule.includes("Hackathon — Lackathon"));
});
