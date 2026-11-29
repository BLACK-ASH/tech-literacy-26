import { z } from "zod";

export const joinSchema = z.object({
  passCode: z.string().trim().toUpperCase().regex(/^[A-F0-9]{8}$/),
});

export const codeSubmissionSchema = z.object({
  challengeId: z.string().min(1).max(64),
  language: z.enum(["javascript", "python", "cpp", "java"]).default("javascript"),
  code: z.string().min(1).max(100_000),
  idempotencyKey: z.string().max(64).optional(),
});

export const quizAnswersSchema = z.object({
  answers: z.record(z.string().max(64), z.string().max(500)).optional(),
});

export const quizAutosaveSchema = quizAnswersSchema.extend({
  answers: z.record(z.string().max(64), z.string().max(500)).default({}),
});

export const typingSubmissionSchema = z.object({
  passageId: z.string().min(1).max(64),
  typedText: z.string().max(20_000),
  errors: z.number().int().min(0).max(20_000).default(0),
  timeMs: z.number().int().min(0).max(86_400_000).default(0),
  passageCompleted: z.boolean().default(false),
});

export const draftSchema = z.object({
  scope: z.string().min(1).max(128),
  data: z.unknown(),
});

export const incidentSchema = z.object({
  type: z.enum(["blur", "visibility", "fullscreen-exit", "grace-expired", "paste", "devtools"]),
});

export const exitSchema = z.object({
  confirmation: z.literal("EXIT"),
  drafts: z.array(draftSchema).optional(),
});

export function validationError(error: z.ZodError) {
  return { error: "Invalid request", details: error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) };
}
