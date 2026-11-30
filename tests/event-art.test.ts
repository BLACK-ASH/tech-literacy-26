import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CodeRushArt } from "../components/public/event-art/code-rush-art";
import { BugHuntArt } from "../components/public/event-art/bug-hunt-art";
import { QuizArenaArt } from "../components/public/event-art/quiz-arena-art";
import { KeyboardNinjasArt } from "../components/public/event-art/keyboard-ninjas-art";
import { UiBattleArt } from "../components/public/event-art/ui-battle-art";
import { LackathonArt } from "../components/public/event-art/lackathon-art";
import { CodequestArt } from "../components/public/event-art/codequest-art";

test("each event has distinct authored SVG artwork", () => {
  const arts = [
    ["code-rush", CodeRushArt],
    ["bug-hunt", BugHuntArt],
    ["tech-quiz-arena", QuizArenaArt],
    ["keyboard-ninjas", KeyboardNinjasArt],
    ["ui-battle", UiBattleArt],
    ["lackathon", LackathonArt],
    ["codequest", CodequestArt],
  ] as const;

  assert.equal(new Set(arts.map(([slug]) => slug)).size, 7);
  for (const [slug, Art] of arts) {
    const html = renderToStaticMarkup(createElement(Art));
    assert.ok(html.includes(`data-art="${slug}"`), `missing art root for ${slug}`);
    assert.ok(html.includes("<svg"), `missing svg for ${slug}`);
    assert.ok(html.includes('aria-hidden="true"'), `art must be decorative for ${slug}`);
  }
});
