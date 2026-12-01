import { Prisma, PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import { CONFIRMED_EVENTS } from "../lib/event-seed-data";
import { ARENA_CONTENT_SLUGS, loadArenaContent } from "../lib/arena-content";
import {
  ARENA_SEED_EVENT_SLUGS,
  ARENA_SEED_PASSWORD,
  ARENA_SEED_SESSION,
  ARENA_SEED_USERS,
} from "../lib/arena-seed-users";

const prisma = new PrismaClient();

async function seedEvents() {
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

async function seedArenaContent() {
  for (const slug of ARENA_CONTENT_SLUGS) {
    const content = loadArenaContent(slug);
    const event = await prisma.event.findUnique({ where: { slug } });
    if (!event) continue;

    // Skip challenges with submissions: deleting those would cascade into submissions.
    await prisma.challenge.deleteMany({
      where: { eventId: event.id, submissions: { none: {} } },
    });
    await prisma.testCase.deleteMany({
      where: { challenge: { eventId: event.id, submissions: { none: {} } } },
    });
    await prisma.quizQuestion.deleteMany({ where: { eventId: event.id } });
    await prisma.typingPassage.deleteMany({ where: { eventId: event.id } });

    if (content.mode === "code") {
      let testCaseNumber = 0;
      for (const challenge of content.challenges ?? []) {
        const challengeData = {
          type: challenge.type,
          title: challenge.title,
          description: challenge.description,
          difficulty: challenge.difficulty,
          points: challenge.points,
          order: challenge.order,
          languageConfig: challenge.languageConfig,
          content: challenge.content as Prisma.InputJsonValue,
        };
        await prisma.challenge.upsert({
          where: { id: challenge.id },
          create: { id: challenge.id, eventId: event.id, ...challengeData },
          update: challengeData,
        });
        for (const testCase of challenge.testCases) {
          testCaseNumber += 1;
          await prisma.testCase.create({
            data: {
              id: `seed:${slug}:testcase:${testCaseNumber}`,
              challengeId: challenge.id,
              kind: testCase.kind,
              input: testCase.input,
              expectedOutput: testCase.expectedOutput,
              weight: testCase.weight,
              order: testCase.order,
            },
          });
        }
      }
    }

    if (content.mode === "quiz") {
      for (const question of content.questions ?? []) {
        const questionData = {
          text: question.text,
          options: question.options,
          correctOption: question.correctOption,
          points: question.points,
          order: question.order,
        };
        await prisma.quizQuestion.upsert({
          where: { id: question.id },
          create: { id: question.id, eventId: event.id, ...questionData },
          update: questionData,
        });
      }
    }

    if (content.mode === "typing") {
      for (const passage of content.passages ?? []) {
        const passageData = { text: passage.text, order: passage.order };
        await prisma.typingPassage.upsert({
          where: { id: passage.id },
          create: { id: passage.id, eventId: event.id, ...passageData },
          update: passageData,
        });
      }
    }

    const scoring = content.scoring ?? {
      partialCreditMode: "ratio",
      penaltyPerFailure: 2,
      quizNegativeMarking: 0,
      leaderboardVisible: true,
    };
    await prisma.scoringConfig.upsert({
      where: { eventId: event.id },
      create: { eventId: event.id, ...scoring },
      update: scoring,
    });
  }
  console.log(`Replaced arena content for ${ARENA_CONTENT_SLUGS.length} events`);
}

async function seedArenaUsers() {
  const passwordHash = await hashPassword(ARENA_SEED_PASSWORD);
  const seededUsers = [];

  for (const seed of ARENA_SEED_USERS) {
    const user = await prisma.user.upsert({
      where: { email: seed.email },
      create: {
        email: seed.email,
        name: seed.name,
        fullName: seed.fullName,
        playerName: seed.playerName,
        year: seed.year,
        rollNumber: seed.rollNumber,
        role: seed.role,
        emailVerified: seed.emailVerified,
      },
      update: {
        name: seed.name,
        fullName: seed.fullName,
        playerName: seed.playerName,
        year: seed.year,
        emailVerified: seed.emailVerified,
        role: seed.role,
      },
    });

    const account = await prisma.account.findFirst({
      where: { userId: user.id, providerId: "credential", accountId: user.id },
    });
    if (!account) {
      await prisma.account.create({
        data: {
          userId: user.id,
          providerId: "credential",
          accountId: user.id,
          password: passwordHash,
        },
      });
    }

    await prisma.playerProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        fullName: seed.fullName,
        playerName: seed.playerName,
        year: seed.year,
        rollNumber: seed.rollNumber,
      },
      update: {
        fullName: seed.fullName,
        playerName: seed.playerName,
        year: seed.year,
        rollNumber: seed.rollNumber,
      },
    });

    seededUsers.push({ seed, user });
  }

  for (const { user } of seededUsers) {
    const profile = await prisma.playerProfile.findUniqueOrThrow({ where: { userId: user.id } });
    for (const slug of ARENA_SEED_EVENT_SLUGS) {
      const event = await prisma.event.findUnique({ where: { slug } });
      if (!event) continue;
      await prisma.eventRegistration.upsert({
        where: { eventId_playerId: { eventId: event.id, playerId: profile.id } },
        create: { eventId: event.id, playerId: profile.id, status: "active" },
        update: { status: "active", cancelledAt: null },
      });
    }
  }

  const admin = seededUsers.find(({ seed }) => seed.role === "admin");
  const sessionEvent = await prisma.event.findUnique({ where: { slug: ARENA_SEED_SESSION.eventSlug } });
  const existingSession = await prisma.session.findUnique({
    where: { passCode: ARENA_SEED_SESSION.passCode },
  });
  if (admin && sessionEvent && !existingSession) {
    await prisma.session.create({
      data: {
        eventId: sessionEvent.id,
        passCode: ARENA_SEED_SESSION.passCode,
        durationSeconds: ARENA_SEED_SESSION.durationSeconds,
        remainingSeconds: ARENA_SEED_SESSION.durationSeconds,
        status: "created",
        createdBy: admin.user.id,
      },
    });
  }

  console.log(`Seeded ${seededUsers.length} arena users and ${ARENA_SEED_EVENT_SLUGS.length} registrations each`);
  console.log(`Arena login: ${ARENA_SEED_USERS[0].email} / ${ARENA_SEED_PASSWORD}`);
  console.log(`Arena admin: ${ARENA_SEED_USERS[2].email} / ${ARENA_SEED_PASSWORD}`);
  console.log(`Startable quiz session pass code: ${ARENA_SEED_SESSION.passCode}`);
}

async function main() {
  await seedEvents();
  await seedArenaContent();
  if (process.env.SEED_ARENA_USERS === "true") await seedArenaUsers();
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
