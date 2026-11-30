import assert from "node:assert/strict";
import test from "node:test";
import { searchPlayersByName, uniquePlayerIds } from "../lib/teams";

const players = [
  { id: "p1", playerName: "Ace Coder", rollNumber: "24A", year: "2" },
  { id: "p2", playerName: "ace coder", rollNumber: "24B", year: "3" },
  { id: "p1", playerName: "Ace Coder", rollNumber: "24A", year: "2" },
  { id: "p3", playerName: "Team Mate", rollNumber: "24C", year: "2" },
];

test("player search matches display names case-insensitively and returns stable ids", () => {
  assert.deepEqual(
    searchPlayersByName(players, "ACE"),
    [
      { id: "p1", playerName: "Ace Coder", rollNumber: "24A", year: "2" },
      { id: "p2", playerName: "ace coder", rollNumber: "24B", year: "3" },
    ],
  );
});

test("player search excludes already selected ids", () => {
  assert.deepEqual(searchPlayersByName(players, "ace", ["p1"]), [
    { id: "p2", playerName: "ace coder", rollNumber: "24B", year: "3" },
  ]);
});

test("player selection cannot contain the same player twice", () => {
  assert.deepEqual(uniquePlayerIds(["p1", "p2", "p1"]), ["p1", "p2"]);
});

test("empty player search returns no directory results", () => {
  assert.deepEqual(searchPlayersByName(players, "  "), []);
});
