import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const STYLE_PATH = "styles/event-details.css";
const css = readFileSync(STYLE_PATH, "utf8");

function ruleBody(selector: string): string {
  const match = css.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `${STYLE_PATH} is missing the ${selector} rule`);
  return match[1];
}

test("shared detail styles define the readable article and roster contract", () => {
  for (const selector of [
    ".detail-content",
    ".event-detail-article",
    ".event-detail-section",
    ".event-detail-section__heading",
    ".event-detail-section__paragraph",
    ".event-detail-section__list",
    ".event-roster",
    ".event-roster__heading",
    ".event-roster__list",
    ".event-roster__name",
    ".event-roster__empty",
    ".detail-fallback-meta",
  ]) {
    assert.ok(css.includes(selector), `${STYLE_PATH} is missing ${selector}`);
  }

  const article = ruleBody(".event-detail-article");
  assert.match(article, /max-width:\s*68ch/, "article prose must be line-length limited");
  assert.match(article, /font-size:\s*1\.0625rem/, "article body must use readable type");
  assert.match(article, /line-height:\s*1\.7/, "article body must use readable leading");
  assert.match(ruleBody(".detail-content"), /display:\s*grid/, "detail body must stack in one grid column");
  assert.match(ruleBody(".event-roster__list"), /flex-wrap:\s*wrap/, "roster names must wrap on narrow screens");
});

test("shared detail styles collapse the article at 390px", () => {
  const mobile = css.match(/@media\s*\(max-width:\s*390px\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(mobile, `${STYLE_PATH} is missing a 390px layout rule`);
  assert.match(mobile[1], /\.event-detail-article/, "390px rule must cover the article");
  assert.match(mobile[1], /\.event-roster__list/, "390px rule must cover the roster");
});
