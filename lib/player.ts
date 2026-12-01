import { prisma } from "./db";
import { getSession } from "./session";
import { isAdminEmail } from "./admin-env";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  fullName?: string;
  playerName?: string;
  year?: string;
  rollNumber?: string;
  role?: string;
  walkIn?: boolean;
};

export async function getOrCreatePlayerProfile(user: AuthUser) {
  const existing = await prisma.playerProfile.findUnique({ where: { userId: user.id } });
  if (existing) return existing;
  return prisma.playerProfile.create({
    data: {
      userId: user.id,
      fullName: user.fullName || user.name,
      playerName: user.playerName || user.name,
      year: user.year || "",
      rollNumber: user.rollNumber || user.id,
    },
  });
}

export async function getCurrentPlayer() {
  const session = await getSession();
  if (!session?.user) return null;
  const user = session.user as AuthUser;
  if (isAdminEmail(user.email) && user.role !== "admin") {
    await prisma.user.update({ where: { id: user.id }, data: { role: "admin" } }).catch(() => undefined);
    user.role = "admin";
  }
  const profile = await getOrCreatePlayerProfile(user);
  return { user, profile };
}