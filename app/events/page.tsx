import { prisma } from "@/lib/db";
import { EventsIndex } from "@/components/public/events-index";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await prisma.event
    .findMany({ where: { published: true }, orderBy: { createdAt: "asc" } })
    .catch(() => []);

  return <EventsIndex events={events} />;
}
