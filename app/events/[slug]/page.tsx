import { prisma } from "@/lib/db";
import { Card, Button } from "@/components/ui";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug } }).catch(() => null);

  if (!event) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-12">
        <Card>
          <p className="text-text-secondary">Event not found.</p>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-bold">{event.name}</h1>
      <p className="mt-2 text-text-secondary">{event.category}</p>
      <div className="mt-6 grid gap-4">
        <Card>
          <h2 className="font-semibold">Details</h2>
          <p className="mt-2 text-sm">{event.description}</p>
          <p className="mt-2 text-sm text-text-secondary">
            Duration: {event.durationMinutes} minutes
          </p>
          <p className="mt-2 text-sm text-text-secondary">
            Participation: {event.participationType}
          </p>
        </Card>
        <Card>
          <h2 className="font-semibold">Registration</h2>
          <p className="mt-2 text-sm text-text-secondary">
            {event.registrationOpen ? "Registration is open." : "Registration Closed"}
          </p>
          <div className="mt-4">
            <Link href="/register">
              <Button disabled={!event.registrationOpen}>Register</Button>
            </Link>
          </div>
        </Card>
      </div>
    </main>
  );
}