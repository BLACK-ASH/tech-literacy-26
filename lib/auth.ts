import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db";

export const auth = betterAuth({
  secret:
    process.env.BETTER_AUTH_SECRET ||
    (process.env.NODE_ENV === "production" ? undefined : "dev-secret-change-me"),
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  session: { modelName: "AuthSession" },
  account: { modelName: "Account" },
  verification: { modelName: "Verification" },
  user: {
    modelName: "User",
    additionalFields: {
      fullName: { type: "string", required: true },
      playerName: { type: "string", required: true },
      year: { type: "string", required: true },
      rollNumber: { type: "string", required: true },
      role: { type: "string", required: false, defaultValue: "player" },
      walkIn: { type: "boolean", required: false, defaultValue: false },
    },
  },
});