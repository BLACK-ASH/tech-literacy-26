import { readFileSync } from "node:fs";
import { z } from "zod";

export const ARENA_CONTENT_SLUGS: string[] = [
  "code-rush",
  "bug-hunt",
  "tech-quiz-arena",
  "keyboard-ninjas",
];

const fixedScoringSchema = z.object({
  partialCreditMode: z.literal("ratio"),
  penaltyPerFailure: z.literal(2),
  quizNegativeMarking: z.literal(0),
  leaderboardVisible: z.literal(true),
});

const testCaseSchema = z.object({
  kind: z.enum(["public", "hidden"]),
  input: z.string(),
  expectedOutput: z.string(),
  weight: z.number().int().positive().default(1),
  order: z.number().int().min(0),
});

const codeSnippetSchema = z.record(z.string().min(1), z.string());

const challengeSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  difficulty: z.string().min(1),
  points: z.number().int().positive(),
  order: z.number().int().min(0),
  languageConfig: z.array(z.string().min(1)).min(1),
  content: z.object({
    starterCode: codeSnippetSchema.optional(),
    faultyCode: codeSnippetSchema.optional(),
  }).passthrough().default({}),
  testCases: z.array(testCaseSchema).min(1),
}).superRefine((challenge, ctx) => {
  if (challenge.type === "code" && !challenge.content.starterCode?.python) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["content", "starterCode"], message: "code challenges need Python starterCode" });
  }
  if (challenge.type === "debug" && !challenge.content.faultyCode?.python) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["content", "faultyCode"], message: "debug challenges need Python faultyCode" });
  }
});

const questionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  options: z.array(z.string().min(1)).min(2),
  correctOption: z.string().min(1),
  points: z.number().int().positive(),
  order: z.number().int().min(0),
}).superRefine((question, ctx) => {
  if (!question.options.includes(question.correctOption)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["correctOption"],
      message: "correctOption must be one of options",
    });
  }
});

const passageSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  order: z.number().int().min(0),
});

export const arenaContentSchema = z.object({
  slug: z.string().min(1),
  mode: z.enum(["code", "quiz", "typing"]),
  scoring: fixedScoringSchema.optional(),
  challenges: z.array(challengeSchema).optional(),
  questions: z.array(questionSchema).optional(),
  passages: z.array(passageSchema).optional(),
}).superRefine((content, ctx) => {
  const required = content.mode === "code" ? "challenges" : content.mode === "quiz" ? "questions" : "passages";
  if (!content[required]?.length) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: [required], message: `${required} must not be empty` });
  }
});

export type ArenaContent = z.infer<typeof arenaContentSchema>;

const SLUG_SET = new Set<string>(ARENA_CONTENT_SLUGS);

export function loadArenaContent(slug: string): ArenaContent {
  if (!SLUG_SET.has(slug)) {
    throw new Error(`Unknown arena content slug: ${slug}`);
  }

  const file = new URL(`../prisma/arena-content/${slug}.json`, import.meta.url);
  const raw = JSON.parse(readFileSync(file, "utf8")) as unknown;
  const parsed = arenaContentSchema.parse(raw);
  if (parsed.slug !== slug) {
    throw new Error(`Arena content slug mismatch: expected ${slug}, got ${parsed.slug}`);
  }
  return parsed;
}
