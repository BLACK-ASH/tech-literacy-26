"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";
import { createUniquePassCode } from "@/lib/sessions";
import { finalizeQuizSession } from "@/lib/quiz";
import { computeSessionResults } from "@/lib/results";
import { lockTeamsForEvent } from "@/lib/teams";
import { scoringConfigSchema, validationError } from "@/lib/validation";
import { isCanonicalEventSlug } from "@/lib/event-seed-data";
import { isArenaEventSlug } from "@/lib/arena-routing";
import { buildStartAnnouncement, writeStartAnnouncement } from "@/lib/session-start-announcement";
import {
  parseChallengeTestCases,
  parseQuizFormFields,
  testCasesForReplace,
} from "@/lib/admin-challenge-form";
import { setResultPublication } from "@/lib/result-publication";

async function adminOrThrow() {
  const admin = await requireAdmin();
  if (!admin) throw new Error("Forbidden");
  return admin;
}

function str(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createPlayerAction(formData: FormData) {
  const admin = await adminOrThrow();
  const fullName = str(formData, "fullName");
  const playerName = str(formData, "playerName") || fullName;
  const year = str(formData, "year");
  const rollNumber = str(formData, "rollNumber");
  const email = str(formData, "email");
  if (!fullName || !rollNumber) throw new Error("fullName and rollNumber required");

  const existing = await prisma.playerProfile.findUnique({ where: { rollNumber } });
  if (existing) {
    await auditLog(admin.user.id, "player.walkin.reuse", "PlayerProfile", existing.id, { rollNumber });
    revalidatePath("/admin/players");
    return;
  }

  let user = await prisma.user.findUnique({ where: { rollNumber } });
  if (!user) {
    const userEmail = email || `${rollNumber.replace(/\s+/g, "").toLowerCase()}@walkin.local`;
    user = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!user) {
      user = await prisma.user.create({
        data: { name: fullName, email: userEmail, fullName, playerName, year, rollNumber, role: "player", walkIn: true, emailVerified: true },
      });
    }
  }
  const profile = await prisma.playerProfile.create({
    data: { userId: user.id, fullName, playerName, year, rollNumber },
  });
  await auditLog(admin.user.id, "player.create", "PlayerProfile", profile.id, { rollNumber });
  revalidatePath("/admin/players");
}

export async function updatePlayerAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  const fullName = str(formData, "fullName");
  const playerName = str(formData, "playerName");
  const year = str(formData, "year");
  const rollNumber = str(formData, "rollNumber");
  if (!id || !fullName || !playerName || !year || !rollNumber) throw new Error("Missing fields");

  const profile = await prisma.playerProfile.findUnique({ where: { id } });
  if (!profile) throw new Error("Player not found");

  await prisma.playerProfile.update({ where: { id }, data: { fullName, playerName, year, rollNumber } });
  await prisma.user.update({ where: { id: profile.userId }, data: { fullName, playerName, year, rollNumber, name: fullName } });
  await auditLog(admin.user.id, "player.update", "PlayerProfile", id, { fullName, playerName, year, rollNumber });
  revalidatePath("/admin/players");
}

export async function deletePlayerAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const profile = await prisma.playerProfile.findUnique({ where: { id } });
  if (!profile) throw new Error("Player not found");
  await prisma.playerProfile.delete({ where: { id } });
  await prisma.user.delete({ where: { id: profile.userId } }).catch(() => undefined);
  await auditLog(admin.user.id, "player.delete", "PlayerProfile", id, { rollNumber: profile.rollNumber });
  revalidatePath("/admin/players");
}

export async function updateEventAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event || !isCanonicalEventSlug(event.slug)) throw new Error("Event not found");

  const registrationOpen = formData.get("registrationOpen") === "on";
  await prisma.event.update({ where: { id }, data: { registrationOpen } });
  if (!registrationOpen) await lockTeamsForEvent(id);
  await auditLog(admin.user.id, "event.update", "Event", id, { registrationOpen });
  revalidatePath("/admin/registrations");
}

export async function addRegistrationAction(formData: FormData) {
  const admin = await adminOrThrow();
  const eventId = str(formData, "eventId");
  const rollNumber = str(formData, "rollNumber");
  const fullName = str(formData, "fullName");
  if (!eventId || !rollNumber) throw new Error("eventId and rollNumber required");

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new Error("Event not found");

  let profile = await prisma.playerProfile.findUnique({ where: { rollNumber } });
  if (!profile) {
    const name = fullName || rollNumber;
    let user = await prisma.user.findUnique({ where: { rollNumber } });
    if (!user) {
      const email = `${rollNumber.replace(/\s+/g, "").toLowerCase()}@walkin.local`;
      user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        user = await prisma.user.create({
          data: { name, email, fullName: name, playerName: name, year: "", rollNumber, role: "player", walkIn: true, emailVerified: true },
        });
      }
    }
    profile = await prisma.playerProfile.create({
      data: { userId: user.id, fullName: name, playerName: name, year: "", rollNumber },
    });
    await auditLog(admin.user.id, "player.walkin.create", "PlayerProfile", profile.id, { rollNumber });
  }

  const existing = await prisma.eventRegistration.findUnique({
    where: { eventId_playerId: { eventId, playerId: profile.id } },
  });
  if (existing?.status === "active") {
    revalidatePath("/admin/registrations");
    return;
  }
  if (existing?.status === "cancelled") {
    const updated = await prisma.eventRegistration.update({
      where: { id: existing.id },
      data: { status: "active", cancelledAt: null, registeredAt: new Date() },
    });
    await auditLog(admin.user.id, "registration.reactivate", "EventRegistration", updated.id, { eventId, playerId: profile.id });
  } else {
    const registration = await prisma.eventRegistration.create({
      data: { eventId, playerId: profile.id, status: "active" },
    });
    await auditLog(admin.user.id, "registration.create", "EventRegistration", registration.id, { eventId, playerId: profile.id });
  }
  revalidatePath("/admin/registrations");
}

export async function deleteRegistrationAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const registration = await prisma.eventRegistration.findUnique({ where: { id } });
  if (!registration) throw new Error("Registration not found");
  await prisma.eventRegistration.delete({ where: { id } });
  await auditLog(admin.user.id, "registration.delete", "EventRegistration", id, { eventId: registration.eventId, playerId: registration.playerId });
  revalidatePath("/admin/registrations");
}

export async function deleteTeamAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const team = await prisma.team.findUnique({ where: { id } });
  if (!team) throw new Error("Team not found");
  await prisma.team.delete({ where: { id } });
  await auditLog(admin.user.id, "team.delete", "Team", id, { name: team.name, eventId: team.eventId });
  revalidatePath("/admin/teams");
}

export async function removeTeamMemberAction(formData: FormData) {
  const admin = await adminOrThrow();
  const teamId = str(formData, "teamId");
  const playerId = str(formData, "playerId");
  if (!teamId || !playerId) throw new Error("teamId and playerId required");
  const member = await prisma.teamMember.findUnique({ where: { teamId_playerId: { teamId, playerId } } });
  if (!member) throw new Error("Member not found");
  await prisma.teamMember.delete({ where: { id: member.id } });
  await auditLog(admin.user.id, "team.member.remove", "TeamMember", member.id, { teamId, playerId });
  revalidatePath("/admin/teams");
}

export async function createChallengeAction(formData: FormData) {
  const admin = await adminOrThrow();
  const eventId = str(formData, "eventId");
  const title = str(formData, "title");
  if (!eventId || !title) throw new Error("eventId and title required");
  const testCases = parseChallengeTestCases(formData);
  const challenge = await prisma.challenge.create({
    data: {
      eventId,
      type: str(formData, "type") || "code",
      title,
      description: str(formData, "description"),
      difficulty: str(formData, "difficulty") || null,
      points: Number(str(formData, "points")) || 100,
      order: Number(str(formData, "order")) || 0,
      content: {},
      testCases: testCases.length ? { create: testCases } : undefined,
    },
  });
  await auditLog(admin.user.id, "challenge.create", "Challenge", challenge.id, { eventId, title });
  revalidatePath("/admin/challenges");
}

export async function deleteChallengeAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const challenge = await prisma.challenge.findUnique({ where: { id } });
  if (!challenge) throw new Error("Challenge not found");
  await prisma.challenge.delete({ where: { id } });
  await auditLog(admin.user.id, "challenge.delete", "Challenge", id, { title: challenge.title });
  revalidatePath("/admin/challenges");
}

export async function updateChallengeAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const challenge = await prisma.challenge.findUnique({ where: { id } });
  if (!challenge) throw new Error("Challenge not found");
  const title = str(formData, "title");
  if (!title) throw new Error("title required");
  const testCases = testCasesForReplace(formData);
  const data = {
    eventId: str(formData, "eventId") || challenge.eventId,
    title,
    type: str(formData, "type") || challenge.type,
    description: str(formData, "description") || challenge.description,
    difficulty: str(formData, "difficulty") || null,
    points: Number(str(formData, "points")) || challenge.points,
    order: Number(str(formData, "order")) || 0,
  };
  await prisma.$transaction(async (tx) => {
    await tx.challenge.update({ where: { id }, data });
    if (testCases !== null) {
      await tx.testCase.deleteMany({ where: { challengeId: id } });
      for (const testCase of testCases) {
        await tx.testCase.create({ data: { ...testCase, challengeId: id } });
      }
    }
  });
  await auditLog(admin.user.id, "challenge.update", "Challenge", id, {
    ...data,
    testCases: testCases === null ? "preserved" : testCases.length,
  });
  revalidatePath("/admin/challenges");
}

export async function createQuizQuestionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const eventId = str(formData, "eventId");
  const text = str(formData, "text");
  if (!eventId || !text) throw new Error("eventId and text required");
  const { options, correctOption } = parseQuizFormFields(formData);
  const question = await prisma.quizQuestion.create({
    data: {
      eventId,
      text,
      options: options as never,
      correctOption,
      points: Number(str(formData, "points")) || 1,
      order: Number(str(formData, "order")) || 0,
    },
  });
  await auditLog(admin.user.id, "quizQuestion.create", "QuizQuestion", question.id, { eventId });
  revalidatePath("/admin/challenges");
}

export async function deleteQuizQuestionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  await prisma.quizQuestion.delete({ where: { id } });
  await auditLog(admin.user.id, "quizQuestion.delete", "QuizQuestion", id, {});
  revalidatePath("/admin/challenges");
}

export async function updateQuizQuestionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const question = await prisma.quizQuestion.findUnique({ where: { id } });
  if (!question) throw new Error("Question not found");
  const text = str(formData, "text");
  if (!text) throw new Error("text required");
  const { options, correctOption } = parseQuizFormFields(formData);
  const data = {
    eventId: str(formData, "eventId") || question.eventId,
    text,
    options: options as never,
    correctOption,
    points: Number(str(formData, "points")) || question.points,
    order: Number(str(formData, "order")) || 0,
  };
  await prisma.quizQuestion.update({ where: { id }, data });
  await auditLog(admin.user.id, "quizQuestion.update", "QuizQuestion", id, { ...data, options });
  revalidatePath("/admin/challenges");
}

export async function createTypingPassageAction(formData: FormData) {
  const admin = await adminOrThrow();
  const eventId = str(formData, "eventId");
  const text = str(formData, "text");
  if (!eventId || !text) throw new Error("eventId and text required");
  const passage = await prisma.typingPassage.create({
    data: { eventId, text, order: Number(str(formData, "order")) || 0 },
  });
  await auditLog(admin.user.id, "typingPassage.create", "TypingPassage", passage.id, { eventId });
  revalidatePath("/admin/challenges");
}

export async function deleteTypingPassageAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  await prisma.typingPassage.delete({ where: { id } });
  await auditLog(admin.user.id, "typingPassage.delete", "TypingPassage", id, {});
  revalidatePath("/admin/challenges");
}

export async function updateTypingPassageAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const passage = await prisma.typingPassage.findUnique({ where: { id } });
  if (!passage) throw new Error("Passage not found");
  const text = str(formData, "text");
  if (!text) throw new Error("text required");
  const data = {
    eventId: str(formData, "eventId") || passage.eventId,
    text,
    order: Number(str(formData, "order")) || 0,
  };
  await prisma.typingPassage.update({ where: { id }, data });
  await auditLog(admin.user.id, "typingPassage.update", "TypingPassage", id, data);
  revalidatePath("/admin/challenges");
}

export async function upsertScoringConfigAction(formData: FormData) {
  const admin = await adminOrThrow();
  const eventId = str(formData, "eventId");
  const parsed = scoringConfigSchema.safeParse({
    eventId,
    partialCreditMode: str(formData, "partialCreditMode") || "ratio",
    penaltyPerFailure: str(formData, "penaltyPerFailure") || "2",
    quizNegativeMarking: str(formData, "quizNegativeMarking") || "0",
    timeTieBreak: str(formData, "timeTieBreak") || "asc",
    leaderboardVisible: formData.get("leaderboardVisible") === "on",
  });
  if (!parsed.success) throw new Error(validationError(parsed.error).details.map((d) => d.message).join("; "));
  const data = {
    partialCreditMode: parsed.data.partialCreditMode,
    penaltyPerFailure: parsed.data.penaltyPerFailure,
    quizNegativeMarking: parsed.data.quizNegativeMarking,
    typingWeights: parsed.data.typingWeights,
    timeTieBreak: parsed.data.timeTieBreak,
    leaderboardVisible: parsed.data.leaderboardVisible,
  };
  const config = await prisma.scoringConfig.upsert({
    where: { eventId },
    create: { eventId, ...data },
    update: data,
  });
  await auditLog(admin.user.id, "scoringConfig.update", "ScoringConfig", config.id, data);
  revalidatePath("/admin/challenges");
}

export async function createAnnouncementAction(formData: FormData) {
  const admin = await adminOrThrow();
  const title = str(formData, "title");
  const body = str(formData, "body");
  if (!title || !body) throw new Error("title and body required");
  const scope = str(formData, "scope") || "global";
  const eventId = str(formData, "eventId") || null;
  const announcement = await prisma.announcement.create({
    data: { scope, eventId, title, body, authorId: admin.user.id },
  });
  await auditLog(admin.user.id, "announcement.create", "Announcement", announcement.id, { scope, eventId });
  revalidatePath("/admin/announcements");
}

export async function deleteAnnouncementAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  await prisma.announcement.delete({ where: { id } });
  await auditLog(admin.user.id, "announcement.delete", "Announcement", id, {});
  revalidatePath("/admin/announcements");
}

export async function createSessionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const eventId = str(formData, "eventId");
  const durationMinutes = Number(str(formData, "durationMinutes")) || 60;
  if (!eventId) throw new Error("eventId required");
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new Error("Event not found");
  if (!isArenaEventSlug(event.slug)) throw new Error("Sessions are only available for arena events");
  const passCode = await createUniquePassCode();
  const session = await prisma.session.create({
    data: {
      eventId,
      passCode,
      durationSeconds: durationMinutes * 60,
      remainingSeconds: durationMinutes * 60,
      status: "created",
      createdBy: admin.user.id,
    },
  });
  await auditLog(admin.user.id, "session.create", "Session", session.id, { eventId, passCode, durationMinutes });
  revalidatePath("/admin/sessions");
}

export async function startSessionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  await prisma.$transaction(async (tx) => {
    const session = await tx.session.findUnique({ where: { id }, include: { event: true } });
    if (!session) throw new Error("Session not found");
    if (session.status !== "created" && session.status !== "waiting") throw new Error("Session cannot be started");
    const live = await tx.session.findFirst({ where: { eventId: session.eventId, status: "live", NOT: { id } } });
    if (live) throw new Error("Another session is already live for this event");
    const remaining = session.remainingSeconds > 0 ? session.remainingSeconds : session.durationSeconds;
    await tx.session.update({ where: { id }, data: { status: "live", startedAt: new Date(), pausedAt: null, remainingSeconds: remaining } });
    await writeStartAnnouncement(tx, buildStartAnnouncement(id, session.event.slug, session.event.name));
  });
  await auditLog(admin.user.id, "session.start", "Session", id, {});
  revalidatePath("/admin/sessions");
}

export async function pauseSessionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) throw new Error("Session not found");
  if (session.status !== "live") throw new Error("Session is not live");
  const elapsed = session.startedAt ? Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000) : 0;
  const remaining = Math.max(0, session.remainingSeconds - elapsed);
  await prisma.session.update({ where: { id }, data: { status: "paused", pausedAt: new Date(), startedAt: null, remainingSeconds: remaining } });
  await auditLog(admin.user.id, "session.pause", "Session", id, { remaining });
  revalidatePath("/admin/sessions");
}

export async function resumeSessionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  await prisma.$transaction(async (tx) => {
    const session = await tx.session.findUnique({ where: { id } });
    if (!session) throw new Error("Session not found");
    if (session.status !== "paused") throw new Error("Session is not paused");
    const live = await tx.session.findFirst({ where: { eventId: session.eventId, status: "live", NOT: { id } } });
    if (live) throw new Error("Another session is already live for this event");
    await tx.session.update({ where: { id }, data: { status: "live", startedAt: new Date(), pausedAt: null } });
  });
  await auditLog(admin.user.id, "session.resume", "Session", id, {});
  revalidatePath("/admin/sessions");
}

export async function stopSessionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) throw new Error("Session not found");
  if (session.status === "ended") throw new Error("Session already ended");
  await prisma.session.update({ where: { id }, data: { status: "ended", endedAt: new Date(), pausedAt: null } });
  await finalizeQuizSession(id, "auto-stop");
  await computeSessionResults(id);
  await auditLog(admin.user.id, "session.stop", "Session", id, {});
  revalidatePath("/admin/sessions");
}

export async function extendSessionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  const rawSeconds = str(formData, "seconds");
  const seconds = Number(rawSeconds);
  if (!id || !rawSeconds || !Number.isInteger(seconds) || seconds <= 0) {
    throw new Error("id and positive seconds required");
  }
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) throw new Error("Session not found");
  if (session.status === "ended") throw new Error("Session ended");
  await prisma.session.update({ where: { id }, data: { remainingSeconds: session.remainingSeconds + seconds } });
  await auditLog(admin.user.id, "session.extend", "Session", id, { seconds });
  revalidatePath("/admin/sessions");
}

export async function announceSessionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  const message = str(formData, "message");
  if (!id || !message) throw new Error("id and message required");
  await prisma.sessionAnnouncement.create({ data: { sessionId: id, message } });
  await auditLog(admin.user.id, "session.announce", "Session", id, { message });
  revalidatePath("/admin/sessions");
}

export async function deleteSessionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) throw new Error("Session not found");
  if (session.status === "live") throw new Error("Cannot delete live session");
  await prisma.session.delete({ where: { id } });
  await auditLog(admin.user.id, "session.delete", "Session", id, { passCode: session.passCode });
  revalidatePath("/admin/sessions");
}

export async function recomputeResultsAction(formData: FormData) {
  const admin = await adminOrThrow();
  const sessionId = str(formData, "sessionId");
  if (!sessionId) throw new Error("sessionId required");
  const rows = await computeSessionResults(sessionId);
  await auditLog(admin.user.id, "results.recompute", "Session", sessionId, { count: rows.length });
  revalidatePath("/admin/results");
}

export async function updateResultAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const result = await prisma.result.findUnique({ where: { id } });
  if (!result) throw new Error("Result not found");

  const totalScore = Number(str(formData, "totalScore"));
  if (!Number.isFinite(totalScore) || totalScore < 0) throw new Error("Invalid score");
  const statusRaw = str(formData, "status") || result.status;
  if (!["pending", "reviewed", "published"].includes(statusRaw)) throw new Error("Invalid status");

  const updated = await prisma.result.update({
    where: { id },
    data: {
      totalScore: Math.round(totalScore),
      manuallyAdjusted: Math.round(totalScore) !== result.totalScore,
      remarks: str(formData, "remarks") || null,
      status: statusRaw,
      reviewedBy: statusRaw === "pending" ? null : admin.user.id,
      reviewedAt: statusRaw === "pending" ? null : new Date(),
      publishedAt: statusRaw === "published" ? new Date() : null,
    },
  });
  await auditLog(admin.user.id, "result.update", "Result", id, { totalScore: updated.totalScore, status: updated.status });
  revalidatePath("/admin/results");
}

export async function setResultPublishAction(formData: FormData) {
  const admin = await adminOrThrow();
  await setResultPublication({
    prisma,
    adminId: admin.user.id,
    auditLog,
    revalidatePath,
    id: str(formData, "id"),
    publish: formData.get("publish") === "on",
  });
}

export async function publishSessionResultsAction(formData: FormData) {
  const admin = await adminOrThrow();
  const sessionId = str(formData, "sessionId");
  if (!sessionId) throw new Error("sessionId required");
  const updated = await prisma.result.updateMany({
    where: { sessionId },
    data: { status: "published", reviewedBy: admin.user.id, reviewedAt: new Date(), publishedAt: new Date() },
  });
  await auditLog(admin.user.id, "results.publish", "Session", sessionId, { count: updated.count });
  revalidatePath("/admin/results");
}