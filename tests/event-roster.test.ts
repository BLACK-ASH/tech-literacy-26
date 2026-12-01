import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { EventRoster } from "../components/event-details/event-roster";

test("public roster renders only registered display names", () => {
  const html = renderToStaticMarkup(
    EventRoster({
      players: [
        {
          id: "reg-1",
          playerName: "Arena One",
          fullName: "Real Person",
          email: "real@example.com",
          rollNumber: "CS-001",
          userId: "user-1",
          status: "active",
        },
      ] as unknown as Parameters<typeof EventRoster>[0]["players"],
    }),
  );

  assert.match(html, /Registered players/);
  assert.match(html, /Arena One/);
  assert.doesNotMatch(html, /Back to events/);
  assert.doesNotMatch(html, /Display names of players registered for this event/);
  assert.doesNotMatch(html, /Real Person/);
  assert.doesNotMatch(html, /real@example\.com/);
  assert.doesNotMatch(html, /CS-001/);
  assert.doesNotMatch(html, /user-1/);
  assert.doesNotMatch(html, /reg-1/);
  assert.doesNotMatch(html, /\bactive\b/);
});

test("public roster shows a neutral empty state", () => {
  const html = renderToStaticMarkup(EventRoster({ players: [] }));
  assert.match(html, /No players have registered yet/);
});

test("public roster can use a team-specific heading", () => {
  const html = renderToStaticMarkup(EventRoster({ players: [], heading: "Registered teams" }));
  assert.match(html, /Registered teams/);
});
