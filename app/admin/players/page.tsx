import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import {
  createPlayerAction,
  updatePlayerAction,
  deletePlayerAction,
} from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminPlayersPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const players = await prisma.playerProfile.findMany({
    include: { user: { select: { email: true, role: true, walkIn: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Players</h1>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Add / Walk-in Player</h2>
        <form action={createPlayerAction} className="grid gap-3 md:grid-cols-5">
          <Input name="fullName" placeholder="Full name" />
          <Input name="playerName" placeholder="Player name" />
          <Input name="year" placeholder="Year" />
          <Input name="rollNumber" placeholder="Roll number" required />
          <Input name="email" placeholder="Email (optional)" />
          <div className="md:col-span-5">
            <Button type="submit">Save Player</Button>
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        {players.map((player) => (
          <Card key={player.id}>
            <form action={updatePlayerAction} className="grid gap-2 md:grid-cols-6">
              <input type="hidden" name="id" value={player.id} />
              <Input name="fullName" defaultValue={player.fullName} />
              <Input name="playerName" defaultValue={player.playerName} />
              <Input name="year" defaultValue={player.year} />
              <Input name="rollNumber" defaultValue={player.rollNumber} />
              <div className="flex items-end gap-2">
                <Button type="submit">Update</Button>
              </div>
            </form>
            <div className="mt-2 flex items-center justify-between text-sm text-text-secondary">
              <span>{player.user.email} · {player.user.walkIn ? "walk-in" : "registered"}</span>
              <form action={deletePlayerAction}>
                <input type="hidden" name="id" value={player.id} />
                <Button type="submit">Delete</Button>
              </form>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}