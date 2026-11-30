export type ScoringFormValues = {
  partialCreditMode: "ratio" | "all-or-nothing";
  penaltyPerFailure: number;
  quizNegativeMarking: number;
  timeTieBreak: "asc" | "desc";
  leaderboardVisible: boolean;
};

export type TestCaseInput = {
  kind: string;
  input: string;
  expectedOutput: string;
  weight: number;
  order: number;
};

export const DEFAULT_SCORING_FORM_VALUES: ScoringFormValues = {
  partialCreditMode: "ratio",
  penaltyPerFailure: 2,
  quizNegativeMarking: 0,
  timeTieBreak: "asc",
  leaderboardVisible: false,
};

function value(formData: FormData, key: string) {
  const raw = formData.get(key);
  return typeof raw === "string" ? raw.trim() : "";
}

export function scoringFormValues(config: Record<string, unknown> | null | undefined): ScoringFormValues {
  const penalty = config?.penaltyPerFailure;
  const safePenalty =
    typeof penalty === "number" && Number.isInteger(penalty) && penalty >= 0
      ? penalty
      : DEFAULT_SCORING_FORM_VALUES.penaltyPerFailure;
  return {
    partialCreditMode:
      config?.partialCreditMode === "all-or-nothing" ? "all-or-nothing" : "ratio",
    penaltyPerFailure: safePenalty,
    quizNegativeMarking: config?.quizNegativeMarking === -1 ? -1 : 0,
    timeTieBreak: config?.timeTieBreak === "desc" ? "desc" : "asc",
    leaderboardVisible: config?.leaderboardVisible === true,
  };
}

export function parseQuizFormFields(formData: FormData): {
  options: string[];
  correctOption: string;
} {
  const indexes = [
    ...new Set(
      Array.from(formData.keys())
        .map((key) => /^option(\d+)$/.exec(key)?.[1])
        .filter((index): index is string => Boolean(index)),
    ),
  ].sort((a, b) => Number(a) - Number(b));
  const structured = indexes.map((index) => value(formData, `option${index}`));
  const raw = value(formData, "options");
  let options = structured.filter(Boolean);
  if (!options.length) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) options = parsed.map(String);
    } catch {
      options = raw.split("\n").map((line) => line.trim()).filter(Boolean);
    }
  }
  const correct = value(formData, "correctOption");
  if (correct.startsWith("option:")) {
    const index = Number(correct.slice("option:".length));
    return { options, correctOption: options[index] ?? correct };
  }
  if (correct.startsWith("raw:")) {
    return { options, correctOption: correct.slice("raw:".length) };
  }
  const letter = ["a", "b", "c", "d"].indexOf(correct.toLowerCase());
  return { options, correctOption: (letter >= 0 ? options[letter] : "") || correct };
}

export function parseChallengeTestCases(formData: FormData): TestCaseInput[] {
  const indexes = [
    ...new Set(
      Array.from(formData.keys())
        .map((key) => /^testKind(\d+)$/.exec(key)?.[1])
        .filter((index): index is string => Boolean(index)),
    ),
  ].sort((a, b) => Number(a) - Number(b));

  const structured = indexes.flatMap((index, position) => {
    const kind = value(formData, `testKind${index}`);
    const input = value(formData, `testInput${index}`);
    const expectedOutput = value(formData, `testExpected${index}`);
    if (!kind && !input && !expectedOutput) return [];
    return [{ kind: kind || "public", input, expectedOutput, weight: 1, order: position }];
  });
  if (structured.length) return structured;

  const raw = value(formData, "testCases");
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("testCases must be JSON array");
  }
  if (!Array.isArray(parsed)) throw new Error("testCases must be JSON array");
  return parsed.map((item: unknown, index) => {
    const row = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    return {
      kind: typeof row.kind === "string" ? row.kind : "public",
      input: String(row.input ?? ""),
      expectedOutput: String(row.expectedOutput ?? ""),
      weight: Number(row.weight) || 1,
      order: Number(row.order) || index,
    };
  });
}

export function testCasesForReplace(formData: FormData): TestCaseInput[] | null {
  return formData.has("replaceTestCases") ? parseChallengeTestCases(formData) : null;
}
