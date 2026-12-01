import assert from "node:assert/strict";
import test from "node:test";

type RoundItem = { id: string; order: number };
type RoundModule = {
  roundOf: (order: number) => number;
  selectSessionRounds: <T extends RoundItem>(
    items: readonly T[],
    sessionId: string,
    perRound: number,
    roundCount?: number,
  ) => T[][];
  flattenRounds: <T>(rounds: T[][]) => T[];
  CHALLENGES_PER_ROUND: number;
  QUESTIONS_PER_ROUND: number;
  TYPING_PER_ROUND: number;
};

async function loadRounds(): Promise<RoundModule> {
  const loaded = await import("../lib/arena-rounds").catch(() => null);
  assert.ok(loaded, "arena round helpers must exist");
  return loaded as RoundModule;
}

function item(id: string, order: number): RoundItem {
  return { id, order };
}

function pool(round: number, count: number, prefix = "q"): RoundItem[] {
  return Array.from({ length: count }, (_, index) => item(`${prefix}-r${round}-${index}`, (round - 1) * 1000 + index));
}

test("roundOf maps the order convention into three rounds", async () => {
  const { roundOf } = await loadRounds();
  assert.equal(roundOf(0), 1);
  assert.equal(roundOf(999), 1);
  assert.equal(roundOf(1000), 2);
  assert.equal(roundOf(1999), 2);
  assert.equal(roundOf(2000), 3);
  assert.equal(roundOf(2500), 3);
});

test("selectSessionRounds caps each round and ignores out-of-range orders", async () => {
  const { selectSessionRounds } = await loadRounds();
  const items = [...pool(1, 4), ...pool(2, 4), ...pool(3, 4), item("outside", 3000)];

  const rounds = selectSessionRounds(items, "session-a", 3);

  assert.equal(rounds.length, 3);
  for (const round of rounds) assert.equal(round.length, 3);
  assert.ok(rounds.flat().every((entry) => entry.id !== "outside"));
});

test("selectSessionRounds is stable per session and differs across sessions", async () => {
  const { selectSessionRounds } = await loadRounds();
  const items = [...pool(1, 18), ...pool(2, 18), ...pool(3, 18)];

  const first = selectSessionRounds(items, "session-a", 15);
  const again = selectSessionRounds(items, "session-a", 15);
  const other = selectSessionRounds(items, "session-b", 15);

  assert.deepEqual(first, again, "a session must see the same rounds on reload");
  assert.notDeepEqual(
    first.map((round) => round.map((entry) => entry.id)),
    other.map((round) => round.map((entry) => entry.id)),
    "different sessions should not get identical content",
  );
});

test("selectSessionRounds keeps every item when a round pool is smaller than the draw", async () => {
  const { selectSessionRounds, flattenRounds } = await loadRounds();
  const items = [...pool(1, 2), ...pool(2, 1), ...pool(3, 3)];

  const rounds = selectSessionRounds(items, "session-a", 15);

  assert.deepEqual(
    flattenRounds(rounds).map((entry) => entry.id).sort(),
    items.map((entry) => entry.id).sort(),
  );
  assert.deepEqual(rounds.map((round) => round.length), [2, 1, 3]);
});
