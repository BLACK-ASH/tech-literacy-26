import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CONFIRMED_EVENTS } from "../lib/event-seed-data";
import { EVENT_DESIGNS } from "../lib/event-design";
import { CodeRushSection } from "../components/public/home-sections/code-rush-section";
import { BugHuntSection } from "../components/public/home-sections/bug-hunt-section";
import { QuizArenaSection } from "../components/public/home-sections/quiz-arena-section";
import { KeyboardNinjasSection } from "../components/public/home-sections/keyboard-ninjas-section";
import { UiBattleSection } from "../components/public/home-sections/ui-battle-section";
import { LackathonSection } from "../components/public/home-sections/lackathon-section";
import { CodequestSection } from "../components/public/home-sections/codequest-section";

const SECTIONS = [
  { design: EVENT_DESIGNS[0], Component: CodeRushSection },
  { design: EVENT_DESIGNS[1], Component: BugHuntSection },
  { design: EVENT_DESIGNS[2], Component: QuizArenaSection },
  { design: EVENT_DESIGNS[3], Component: KeyboardNinjasSection },
  { design: EVENT_DESIGNS[4], Component: UiBattleSection },
  { design: EVENT_DESIGNS[5], Component: LackathonSection },
  { design: EVENT_DESIGNS[6], Component: CodequestSection },
];

function durationText(minutes: number) {
  if (minutes < 60) return `${minutes} minutes`;
  const days = Math.floor(minutes / 1440);
  const rest = minutes % 1440;
  return rest > 0 ? `${days} day + ${rest} minutes` : `${days} day`;
}

test("seven homepage event sections render distinct immersive experiences", () => {
  const seen = new Set<string>();

  for (const [index, { design, Component }] of SECTIONS.entries()) {
    const event = CONFIRMED_EVENTS[index];
    const html = renderToStaticMarkup(createElement(Component, { event }));

    assert.ok(html.includes(`data-section="event-${event.slug}"`));
    assert.ok(html.includes(`data-detail-index="${design.number}"`));
    assert.ok(html.includes(event.name));
    assert.ok(html.includes(design.tagline));
    const expectedDuration = event.slug === "codequest" ? "Expected 30 min" : durationText(event.durationMinutes);
    assert.ok(html.includes(expectedDuration));
    assert.ok(html.includes(event.participationType));
    assert.ok(html.includes(event.mode));
    assert.ok(html.includes(`href="/events/${event.slug}"`));
    assert.ok(html.includes(`data-art="${design.slug}"`));
    seen.add(design.art);
  }

  assert.equal(seen.size, 7);
});
