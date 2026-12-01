import { redirect } from "next/navigation";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { Card, Button, Input } from "@/components/ui";
import {
  PAGE_SIZE,
  TablePagination,
  firstParam,
  normalizePage,
  pageHref,
} from "@/components/admin/data-table";
import {
  createPlayerAction,
  updatePlayerAction,
  deletePlayerAction,
} from "../actions";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminPlayersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const query = await searchParams;
  const q = firstParam(query.q).trim();
  const editId = firstParam(query.edit);

  const where: Prisma.PlayerProfileWhereInput = q
    ? {
        OR: [
          { fullName: { contains: q } },
          { playerName: { contains: q } },
          { rollNumber: { contains: q } },
          { user: { email: { contains: q } } },
        ],
      }
    : {};

  const [total, editing] = await Promise.all([
    prisma.playerProfile.count({ where }),
    editId
      ? prisma.playerProfile.findUnique({
          where: { id: editId },
          select: {
            id: true,
            fullName: true,
            playerName: true,
            year: true,
            rollNumber: true,
          },
        })
      : null,
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(normalizePage(query.page), pageCount);

  const players = await prisma.playerProfile.findMany({
    where,
    include: { user: { select: { email: true, walkIn: true } } },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <h1 className="text-3xl font-bold">Players</h1>

      <Card aria-label="Add player / walk-in">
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

      {editing && (
        <Card aria-label="Edit player">
          <h2 className="mb-3 text-lg font-semibold">Edit player</h2>
          <form action={updatePlayerAction} className="grid gap-3 md:grid-cols-5">
            <input type="hidden" name="id" value={editing.id} />
            <Input name="fullName" defaultValue={editing.fullName} />
            <Input name="playerName" defaultValue={editing.playerName} />
            <Input name="year" defaultValue={editing.year} />
            <Input name="rollNumber" defaultValue={editing.rollNumber} />
            <div className="md:col-span-5 flex items-center gap-2">
              <Button type="submit">Update</Button>
              <Link
                href={pageHref("/admin/players", { q }, page)}
                className="text-sm text-text-secondary underline"
              >
                Cancel
              </Link>
            </div>
          </form>
          <form action={deletePlayerAction} className="mt-3">
            <input type="hidden" name="id" value={editing.id} />
            <Button type="submit">Delete</Button>
          </form>
        </Card>
      )}

      <Card aria-label="Player filters">
        <form method="get" className="flex flex-wrap items-end gap-3">
          <Input
            name="q"
            defaultValue={q}
            placeholder="Search name, roll number or email"
            className="min-w-64 flex-1"
          />
          <Button type="submit">Filter</Button>
        </form>
      </Card>

      <div className="space-y-3">
        <p className="text-sm text-text-secondary">{total} player{total === 1 ? "" : "s"}</p>
        <Card className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-text-primary">
              <thead>
                <tr className="border-b border-white/10 text-left text-text-secondary">
                  <th className="px-4 py-3">Player name</th>
                  <th className="px-4 py-3">Full name</th>
                  <th className="px-4 py-3">Roll number</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Year</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {players.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-text-secondary">
                      No players match this search.
                    </td>
                  </tr>
                ) : (
                  players.map((player) => (
                    <tr key={player.id} className="border-b border-white/5">
                      <td className="px-4 py-3">{player.playerName}</td>
                      <td className="px-4 py-3">{player.fullName}</td>
                      <td className="px-4 py-3">{player.rollNumber}</td>
                      <td className="px-4 py-3">{player.user.email}</td>
                      <td className="px-4 py-3">{player.year}</td>
                      <td className="px-4 py-3">
                        {player.user.walkIn ? "walk-in" : "registered"}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={pageHref("/admin/players", { q, edit: player.id }, page)}
                          className="text-accent underline"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
        <TablePagination
          page={page}
          pageCount={pageCount}
          hrefFor={(next) => pageHref("/admin/players", { q }, next)}
        />
      </div>
    </main>
  );
}
