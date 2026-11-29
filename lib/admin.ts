import { prisma } from "./db";
import { getCurrentPlayer } from "./player";

export async function requireAdmin() {
  const current = await getCurrentPlayer();
  if (!current) return null;
  if (current.user.role !== "admin") return null;
  return current;
}

export async function auditLog(actorId: string | null, action: string, entityType: string, entityId: string, payload?: unknown) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: actorId ?? undefined,
        action,
        entityType,
        entityId,
        payload: payload === undefined ? undefined : (payload as never),
      },
    });
  } catch {
    // Audit logging must not break primary operation.
  }
}