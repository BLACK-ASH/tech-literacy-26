import assert from "node:assert/strict";
import test from "node:test";
import { eventRosterLabels } from "../lib/teams";

const registrations = [
  { id: "reg-1", playerId: "p1", player: { playerName: "Arena One" } },
  { id: "reg-2", playerId: "p2", player: { playerName: "Arena Two" } },
  { id: "reg-3", playerId: "p3", player: { playerName: "Solo Player" } },
];

const links = [
  { playerId: "p1", team: { id: "team-1", name: "Code Crushers" } },
  { playerId: "p2", team: { id: "team-1", name: "Code Crushers" } },
];

test("team event roster shows one team name per team", () => {
  assert.deepEqual(eventRosterLabels(true, registrations, links), [
    { id: "reg-1", playerName: "Code Crushers" },
    { id: "reg-3", playerName: "Solo Player" },
  ]);
});

test("individual event roster keeps player names", () => {
  assert.deepEqual(eventRosterLabels(false, registrations, links), [
    { id: "reg-1", playerName: "Arena One" },
    { id: "reg-2", playerName: "Arena Two" },
    { id: "reg-3", playerName: "Solo Player" },
  ]);
});
