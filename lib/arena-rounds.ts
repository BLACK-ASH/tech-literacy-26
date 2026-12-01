export const ROUND_COUNT = 3;
export const CHALLENGES_PER_ROUND = 3;
export const QUESTIONS_PER_ROUND = 15;
export const TYPING_PER_ROUND = 1;
export const ROUND_ORDER_SIZE = 1000;

export type RoundItem = { id: string; order: number };

export function roundOf(order: number) {
  return Math.floor(order / ROUND_ORDER_SIZE) + 1;
}

function hash(value: string) {
  let result = 0x811c9dc5;
  for (let index = 0; index < value.length; index++) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 0x01000193) >>> 0;
  }
  return result;
}

export function selectSessionRounds<T extends RoundItem>(
  items: readonly T[],
  sessionId: string,
  perRound: number,
  roundCount = ROUND_COUNT,
): T[][] {
  const groups: T[][] = Array.from({ length: roundCount }, () => []);
  for (const item of items) {
    const index = roundOf(item.order) - 1;
    if (index >= 0 && index < roundCount) groups[index].push(item);
  }
  return groups.map((group) =>
    [...group]
      .sort((a, b) => {
        const byHash = hash(`${sessionId}:${a.id}`) - hash(`${sessionId}:${b.id}`);
        if (byHash !== 0) return byHash;
        if (a.order !== b.order) return a.order - b.order;
        return a.id.localeCompare(b.id);
      })
      .slice(0, Math.max(0, perRound)),
  );
}

export function flattenRounds<T>(rounds: T[][]): T[] {
  return rounds.flat();
}
