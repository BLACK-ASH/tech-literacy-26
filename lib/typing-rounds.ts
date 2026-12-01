export type TypingCharState = "correct" | "incorrect" | "current" | "pending";

export function firstTypingRounds<T extends { id: string; text: string; order: number }>(
  passages: readonly T[],
  limit = 3,
): T[] {
  return passages.slice(0, Math.max(0, limit));
}

export function typingStates(typed: string, target: string): TypingCharState[] {
  const states: TypingCharState[] = [];
  for (let index = 0; index < target.length; index++) {
    if (typed[index] === target[index]) states.push("correct");
    else if (index < typed.length) states.push("incorrect");
    else if (index === typed.length) states.push("current");
    else states.push("pending");
  }
  for (let index = target.length; index < typed.length; index++) states.push("incorrect");
  return states;
}
