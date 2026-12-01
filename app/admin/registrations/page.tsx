import { redirect } from "next/navigation";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { CANONICAL_EVENT_SLUGS } from "@/lib/event-seed-data";
import { Card, Button, Input } from "@/components/ui";
import {
  PAGE_SIZE,
  TablePagination,
  firstParam,
  normalizePage,
  pageHref,
} from "@/components/admin/data-table";
import {
  addRegistrationAction,
  deleteRegistrationAction,
  updateEventAction,
} from "../actions";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminRegistrationsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");

  const query = await searchParams;
  const q = firstParam(query.q).trim();
  const eventId = firstParam(query.eventId);
  const status = firstParam(query.status);
  const editId = firstParam(query.edit);

  const where: Prisma.EventRegistrationWhereInput = {
    ...(eventId ? { eventId } : {}),
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { player: { playerName: { contains: q } } },
            { player: { fullName: { contains: q } } },
            { player: { rollNumber: { contains: q } } },
            { player: { user: { email: { contains: q } } } },
            { event: { name: { contains: q } } },
          ],
        }
      : {}),
  };

  const [events, total, selected] = await Promise.all([
    prisma.event.findMany({
      where: { slug: { in: CANONICAL_EVENT_SLUGS } },
      orderBy: { name: "asc" },
    }),
    prisma.eventRegistration.count({ where }),
    editId
      ? prisma.eventRegistration.findUnique({
          where: { id: editId },
          select: {
            id: true,
            status: true,
            registeredAt: true,
            event: { select: { name: true } },
            player: {
              select: {
                playerName: true,
                fullName: true,
                rollNumber: true,
                year: true,
                user: { select: { email: true } },
                teamMemberships: { include: { team: { select: { id: true, name: true, phone: true, eventId: true } } } },
              },
            },
          },
        })
      : null,
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(normalizePage(query.page), pageCount);

  const registrations = await prisma.eventRegistration.findMany({
    where,
    include: {
      event: { select: { id: true, name: true } },
      player: {
        select: {
          fullName: true,
          playerName: true,
          rollNumber: true,
          year: true,
          user: { select: { email: true } },
          teamMemberships: { include: { team: { select: { id: true, name: true, phone: true, eventId: true } } } },
        },
      },
    },
    orderBy: { registeredAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-3xl font-bold">Registrations</h1>
        <Link href="/admin/sessions" className="text-sm text-accent underline">
          Manage live session participants
        </Link>
        <Link
          href={`/api/admin/registrations/export${eventId ? `?eventId=${encodeURIComponent(eventId)}` : ""}`}
          className="text-sm text-accent underline"
        >
          Export CSV
        </Link>
      </div>

      <Card aria-label="Add registration / walk-in">
        <h2 className="mb-3 text-lg font-semibold">Add Registration / Walk-in</h2>
        <form action={addRegistrationAction} className="grid gap-3 md:grid-cols-4">
          <select name="eventId" className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary" required>
            <option value="">Select event</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>{event.name}</option>
            ))}
          </select>
          <Input name="rollNumber" placeholder="Roll number" required />
          <Input name="fullName" placeholder="Full name (walk-in)" />
          <Button type="submit">Add</Button>
        </form>
      </Card>

      <Card aria-label="Event registration controls">
        <h2 className="mb-3 text-lg font-semibold">Registration controls</h2>
        <p className="mb-3 text-sm text-text-secondary">
          Event details are fixed. Toggle registration for each event; turning it off also locks that event&apos;s teams.
        </p>
        <div className="space-y-3">
          {events.map((event) => (
            <form key={event.id} action={updateEventAction} className="flex flex-wrap items-center gap-3">
              <input type="hidden" name="id" value={event.id} />
              <label className="flex items-center gap-2 text-sm text-text-primary">
                <input
                  type="checkbox"
                  name="registrationOpen"
                  defaultChecked={event.registrationOpen}
                  className="h-4 w-4 accent-accent"
                />
                {event.name}
              </label>
              <Button type="submit" aria-label={`Save registration for ${event.name}`}>Save</Button>
            </form>
          ))}
        </div>
      </Card>

      {selected && (
        <Card aria-label="Remove registration">
          <h2 className="mb-3 text-lg font-semibold">Remove registration</h2>
          <p className="mb-3 text-sm text-text-secondary">
            {selected.player.playerName || selected.player.fullName} ({selected.player.rollNumber}) · {selected.player.fullName} · {selected.player.year ? `Year ${selected.player.year} · ` : ""}{selected.player.user?.email ?? ""} · {selected.event.name} · {selected.status} · {new Date(selected.registeredAt).toLocaleString()}
          </p>
          <div className="flex items-center gap-2">
            <form action={deleteRegistrationAction}>
              <input type="hidden" name="id" value={selected.id} />
              <Button type="submit">Remove</Button>
            </form>
            <Link
              href={pageHref("/admin/registrations", { q, eventId, status }, page)}
              className="text-sm text-text-secondary underline"
            >
              Cancel
            </Link>
          </div>
        </Card>
      )}

      <Card aria-label="Registration filters">
        <form method="get" className="grid gap-3 md:grid-cols-4">
          <Input
            name="q"
            defaultValue={q}
            placeholder="Search player, roll number or email"
            className="md:col-span-2"
          />
          <select name="eventId" defaultValue={eventId} className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary" aria-label="Filter by event">
            <option value="">All events</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>{event.name}</option>
            ))}
          </select>
          <select name="status" defaultValue={status} className="rounded-md border border-white/10 bg-background-secondary px-3 py-2 text-sm text-text-primary" aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="cancelled">Cancelled</option>
            {status && !["active", "cancelled"].includes(status) && (
              <option value={status}>{status}</option>
            )}
          </select>
          <Button type="submit">Filter</Button>
        </form>
      </Card>

      <div className="space-y-3">
        <p className="text-sm text-text-secondary">{total} registration{total === 1 ? "" : "s"}</p>
        <Card className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-text-primary">
              <thead>
                <tr className="border-b border-white/10 text-left text-text-secondary">
                  <th className="px-4 py-3">Player</th>
                  <th className="px-4 py-3">Roll number</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {registrations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-text-secondary">
                      No registrations match these filters.
                    </td>
                  </tr>
                ) : (
                  registrations.map((registration) => (
                    <tr key={registration.id} className="border-b border-white/5">
                      <td className="px-4 py-3">
                        <div>{registration.player.playerName || registration.player.fullName}</div>
                        <div className="text-xs text-text-secondary">
                          {registration.player.fullName}
                          {registration.player.year ? ` · Year ${registration.player.year}` : ""}
                          {registration.player.user?.email ? ` · ${registration.player.user.email}` : ""}
                        </div>
                        {(() => {
                          const team = registration.player.teamMemberships?.find((membership) => membership.team.eventId === registration.event.id)?.team;
                          return team ? (
                            <div className="text-xs text-text-secondary">
                              Team: {team.name}{team.phone ? ` · Phone: ${team.phone}` : ""}
                            </div>
                          ) : null;
                        })()}
                      </td>
                      <td className="px-4 py-3">{registration.player.rollNumber}</td>
                      <td className="px-4 py-3">{registration.event.name}</td>
                      <td className="px-4 py-3">{registration.status}</td>
                      <td className="px-4 py-3">
                        {new Date(registration.registeredAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={pageHref("/admin/registrations", { q, eventId, status, edit: registration.id }, page)}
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
          hrefFor={(next) => pageHref("/admin/registrations", { q, eventId, status }, next)}
        />
      </div>
    </main>
  );
}
