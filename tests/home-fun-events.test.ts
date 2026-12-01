import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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

test("fun events section invites drop-in participation without registration", () => {
  const html = renderToStaticMarkup(createElement(FunEventsSection));

  assert.match(html, /data-section="fun-events"/);
  assert.match(html, /id="fun-events-title"/);
  assert.match(html, /aria-labelledby="fun-events-title"/);
  assert.equal(FUN_EVENTS_EYEBROW, "NO REGISTRATION NEEDED");
  assert.equal(FUN_EVENTS_HEADLINE, "MORE FUN AFTER THE MAIN EVENTS.");
  assert.equal(
    FUN_EVENTS_BODY,
    "There are fun events happening too, so you won't be bored. No sign-up, no registration — just be present and join in.",
  );
  assert.equal(FUN_EVENTS_NUDGE, "Come as you are. Take part.");
  const renderedText = html.replaceAll("&#x27;", "'").replaceAll("&#39;", "'");
  for (const copy of [FUN_EVENTS_EYEBROW, FUN_EVENTS_HEADLINE, FUN_EVENTS_BODY, FUN_EVENTS_NUDGE]) {
    assert.ok(renderedText.includes(copy), `missing copy: ${copy}`);
  }
  assert.ok(!html.includes('href="/register"'));
  assert.ok(!html.includes('href="/events/'));
  assert.ok(!html.includes("Register"));
  assert.ok(!html.includes("Sign up"));
  assert.ok(!html.includes("CODEQUEST"), "fun activity is separate from CODEQUEST");
});

test("homepage places the fun events section after the main events", () => {
  const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  const funIndex = page.indexOf("<FunEventsSection />");

  assert.ok(funIndex > page.indexOf("<LackathonSection"), "fun events must follow LackathonSection");
  assert.ok(funIndex < page.indexOf("<HomeSchedule"), "fun events must precede HomeSchedule");
});
