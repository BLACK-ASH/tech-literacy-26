"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";
import { createUniquePassCode } from "@/lib/sessions";
import { finalizeQuizSession } from "@/lib/quiz";
import { computeSessionResults } from "@/lib/results";
import { lockTeamsForEvent } from "@/lib/teams";
import { scoringConfigSchema, validationError } from "@/lib/validation";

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

export async function createEventAction(formData: FormData) {
  const admin = await adminOrThrow();
  const name = str(formData, "name");
  const description = str(formData, "description");
  if (!name || !description) throw new Error("name and description required");
  const slugInput = str(formData, "slug");
  const slug = (slugInput || name).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const event = await prisma.event.create({
    data: {
      slug,
      name,
      category: str(formData, "category") || "General",
      mode: str(formData, "mode") || "online",
      participationType: str(formData, "participationType") || "individual",
      durationMinutes: Number(str(formData, "durationMinutes")) || 60,
      description,
      rules: str(formData, "rules"),
      instructions: str(formData, "instructions"),
      prepDescription: str(formData, "prepDescription") || null,
      venue: str(formData, "venue") || null,
      registrationOpen: formData.get("registrationOpen") === "on",
      scheduleStart: str(formData, "scheduleStart") ? new Date(str(formData, "scheduleStart")) : null,
      scheduleEnd: str(formData, "scheduleEnd") ? new Date(str(formData, "scheduleEnd")) : null,
    },
  });
  await auditLog(admin.user.id, "event.create", "Event", event.id, { name, slug });
  revalidatePath("/admin/events");
}

export async function updateEventAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw new Error("Event not found");

  const data: Record<string, unknown> = {};
  const name = str(formData, "name");
  if (name) data.name = name;
  const slug = str(formData, "slug");
  if (slug) data.slug = slug.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const category = str(formData, "category");
  if (category) data.category = category;
  const mode = str(formData, "mode");
  if (mode) data.mode = mode;
  const participationType = str(formData, "participationType");
  if (participationType) data.participationType = participationType;
  const durationMinutes = str(formData, "durationMinutes");
  if (durationMinutes) data.durationMinutes = Number(durationMinutes) || event.durationMinutes;
  const description = str(formData, "description");
  if (description) data.description = description;
  const rules = str(formData, "rules");
  if (rules) data.rules = rules;
  const instructions = str(formData, "instructions");
  if (instructions) data.instructions = instructions;
  data.prepDescription = str(formData, "prepDescription") || null;
  data.venue = str(formData, "venue") || null;
  data.registrationOpen = formData.get("registrationOpen") === "on";
  const scheduleStart = str(formData, "scheduleStart");
  data.scheduleStart = scheduleStart ? new Date(scheduleStart) : null;
  const scheduleEnd = str(formData, "scheduleEnd");
  data.scheduleEnd = scheduleEnd ? new Date(scheduleEnd) : null;

  await prisma.event.update({ where: { id }, data });
  if (data.registrationOpen === false) await lockTeamsForEvent(id);
  await auditLog(admin.user.id, "event.update", "Event", id, data);
  revalidatePath("/admin/events");
}

export async function deleteEventAction(formData: FormData) {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  if (!id) throw new Error("id required");
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw new Error("Event not found");
  await prisma.event.delete({ where: { id } });
  await auditLog(admin.user.id, "event.delete", "Event", id, { name: event.name });
  revalidatePath("/admin/events");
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
  let testCases: Array<Record<string, unknown>> = [];
  const raw = str(formData, "testCases");
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) testCases = parsed;
    } catch {
      throw new Error("testCases must be JSON array");
    }
  }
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
      testCases: testCases.length
        ? {
            create: testCases.map((tc, index) => ({
              kind: typeof tc.kind === "string" ? tc.kind : "public",
              input: String(tc.input ?? ""),
              expectedOutput: String(tc.expectedOutput ?? ""),
              weight: Number(tc.weight) || 1,
              order: Number(tc.order) || index,
            })),
          }
        : undefined,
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

export async function createQuizQuestionAction(formData: FormData) {
  const admin = await adminOrThrow();
  const eventId = str(formData, "eventId");
  const text = str(formData, "text");
  if (!eventId || !text) throw new Error("eventId and text required");
  const optionsRaw = str(formData, "options");
  let options: unknown = [];
  if (optionsRaw) {
    try {
      options = JSON.parse(optionsRaw);
    } catch {
      options = optionsRaw.split("\n").map((s) => s.trim()).filter(Boolean);
    }
  }
  const question = await prisma.quizQuestion.create({
    data: {
      eventId,
      text,
      options: options as never,
      correctOption: str(formData, "correctOption"),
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

export async function upsertScoringConfigAction(formData: FormData) {
  const admin = await adminOrThrow();
  const eventId = str(formData, "eventId");
  const parsed = scoringConfigSchema.safeParse({
    eventId,
    partialCreditMode: str(formData, "partialCreditMode") || "ratio",
    penaltyPerFailure: str(formData, "penaltyPerFailure") || "0",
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
    const session = await tx.session.findUnique({ where: { id } });
    if (!session) throw new Error("Session not found");
    if (session.status !== "created" && session.status !== "waiting") throw new Error("Session cannot be started");
    const live = await tx.session.findFirst({ where: { eventId: session.eventId, status: "live", NOT: { id } } });
    if (live) throw new Error("Another session is already live for this event");
    const remaining = session.remainingSeconds > 0 ? session.remainingSeconds : session.durationSeconds;
    await tx.session.update({ where: { id }, data: { status: "live", startedAt: new Date(), pausedAt: null, remainingSeconds: remaining } });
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
  const seconds = Number(str(formData, "seconds")) || 0;
  if (!id || seconds <= 0) throw new Error("id and positive seconds required");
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