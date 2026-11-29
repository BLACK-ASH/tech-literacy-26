import { PrismaClient } from "@prisma/client";
import { CONFIRMED_EVENTS } from "../lib/event-seed-data";

const prisma = new PrismaClient();

async function main() {
  for (const event of CONFIRMED_EVENTS) {
    await prisma.event.upsert({
      where: { slug: event.slug },
      create: event,
      update: {
        name: event.name,
        category: event.category,
        mode: event.mode,
        participationType: event.participationType,
        durationMinutes: event.durationMinutes,
        prepDescription: event.prepDescription,
        description: event.description,
        rules: event.rules,
        instructions: event.instructions,
        published: event.published,
      },
    });
  }
  console.log(`Seeded ${CONFIRMED_EVENTS.length} published events`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
