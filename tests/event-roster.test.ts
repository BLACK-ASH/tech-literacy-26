import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EventRoster } from "../components/event-details/event-roster";

const PLAYERS = [
  {
    id: "registration-1",
    playerName: "PixelWizard",
    fullName: "Private Real Name",
    email: "private@example.test",
    rollNumber: "ABC123",
    userId: "user-secret",
    status: "active",
  },
  { id: "registration-2", playerName: "ByteRunner" },
] as unknown as Parameters<typeof EventRoster>[0]["players"];

test("public roster renders only registered display names", () => {
  const html = renderToStaticMarkup(createElement(EventRoster, { players: PLAYERS }));

  assert.ok(html.includes("Registered players"));
  assert.ok(html.includes("PixelWizard"));
  assert.ok(html.includes("ByteRunner"));
  assert.ok(!html.includes("Private Real Name"));
  assert.ok(!html.includes("private@example.test"));
  assert.ok(!html.includes("ABC123"));
  assert.ok(!html.includes("user-secret"));
  assert.ok(!html.includes("registration-1"));
  assert.ok(!html.includes("active"));
});

test("public roster shows a neutral empty state", () => {
  const html = renderToStaticMarkup(createElement(EventRoster, { players: [] }));

  assert.ok(html.includes("Registered players"));
  assert.ok(html.includes("No players have registered yet."));
  assert.ok(!html.includes("<ul"));
});
