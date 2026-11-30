import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { EventDetailContentSection } from "../lib/event-details-content";
import { EventDetailSections } from "../components/event-details/event-detail-sections";

const SECTIONS: EventDetailContentSection[] = [
  {
    heading: "Overview",
    paragraphs: ["Alpha paragraph."],
  },
  {
    heading: "Workflow",
    steps: ["First step", "Second step"],
  },
  {
    heading: "Rules",
    bullets: ["Rule one"],
  },
];

function render() {
  return renderToStaticMarkup(createElement(EventDetailSections, { sections: SECTIONS }));
}

test("event detail sections render headings and content in source order", () => {
  const html = render();
  const overview = html.indexOf("Overview");
  const workflow = html.indexOf("Workflow");
  const rules = html.indexOf("Rules");

  assert.ok(html.includes("<article"), "long-form copy must use article markup");
  assert.ok(overview >= 0 && overview < workflow && workflow < rules, "headings must stay in source order");
  assert.ok(html.indexOf("Alpha paragraph.") > overview && html.indexOf("Alpha paragraph.") < workflow);
  assert.ok(html.indexOf("First step") > workflow && html.indexOf("First step") < rules);
  assert.ok(html.indexOf("Rule one") > rules);
});

test("event detail sections distinguish paragraphs, steps and bullets", () => {
  const html = render();

  assert.match(html, /<p[^>]*>Alpha paragraph\.<\/p>/);
  assert.match(html, /<ol[^>]*>.*First step.*Second step.*<\/ol>/);
  assert.match(html, /<ul[^>]*>.*Rule one.*<\/ul>/);
});
