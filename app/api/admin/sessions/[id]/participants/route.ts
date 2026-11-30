import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, auditLog } from "@/lib/admin";
import {
  decideParticipantAdmission,
  parseParticipantIdentity,
  participantStatusForSession,
} from "@/lib/admin-session-monitor";

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;

  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (session.status === "ended") {
    return NextResponse.json({ error: "Session has ended", code: "SESSION_ENDED" }, { status: 409 });
  }

  const body = await request.json().catch(() => ({}));
  const identity = parseParticipantIdentity(body);
  if (!identity) return NextResponse.json({ error: "rollNumber required" }, { status: 400 });

  let profile = await prisma.playerProfile.findUnique({ where: { rollNumber: identity.rollNumber } });
  const registration = profile
    ? await prisma.eventRegistration.findUnique({
        where: { eventId_playerId: { eventId: session.eventId, playerId: profile.id } },
      })
    : null;
  const decision = decideParticipantAdmission(identity, profile, registration);
  if (decision.kind === "not_registered") {
    return NextResponse.json({ error: "Not registered for this event", code: "NOT_REGISTERED" }, { status: 403 });
  }

  if (profile) {
    const existing = await prisma.sessionParticipant.findUnique({
      where: { sessionId_playerId: { sessionId: id, playerId: profile.id } },
    });
    if (existing) return NextResponse.json({ participant: existing, duplicate: true }, { status: 200 });
  }

  if (decision.createProfile) {
    const fullName = identity.fullName ?? identity.rollNumber;
    const year = identity.year ?? "";
    let user = await prisma.user.findUnique({ where: { rollNumber: identity.rollNumber } });
    if (!user) {
      const email = `${identity.rollNumber.replace(/\s+/g, "").toLowerCase()}@walkin.local`;
      user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        try {
          user = await prisma.user.create({
            data: {
              name: fullName,
              email,
              fullName,
              playerName: fullName,
              year,
              rollNumber: identity.rollNumber,
              role: "player",
              walkIn: true,
              emailVerified: true,
            },
          });
        } catch (error) {
          if (!isUniqueViolation(error)) throw error;
          user = (await prisma.user.findUnique({ where: { rollNumber: identity.rollNumber } }))
            ?? (await prisma.user.findUnique({ where: { email } }));
          if (!user) throw error;
        }
      }
    }
    try {
      profile = await prisma.playerProfile.create({
        data: { userId: user.id, fullName, playerName: fullName, year, rollNumber: identity.rollNumber },
      });
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      profile = await prisma.playerProfile.findUnique({ where: { rollNumber: identity.rollNumber } });
      if (!profile) throw error;
    }
  }

  if (decision.ensureRegistration) {
    if (registration) {
      await prisma.eventRegistration.update({
        where: { id: registration.id },
        data: { status: "active", cancelledAt: null, registeredAt: new Date() },
      });
    } else {
      try {
        await prisma.eventRegistration.create({
          data: { eventId: session.eventId, playerId: profile!.id, status: "active" },
        });
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        const existingRegistration = await prisma.eventRegistration.findUnique({
          where: { eventId_playerId: { eventId: session.eventId, playerId: profile!.id } },
        });
        if (!existingRegistration) throw error;
      }
    }
  }

  const status = participantStatusForSession(session.status);
  let participant;
  try {
    participant = await prisma.sessionParticipant.create({
      data: { sessionId: id, playerId: profile!.id, status },
    });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    const existing = await prisma.sessionParticipant.findUnique({
      where: { sessionId_playerId: { sessionId: id, playerId: profile!.id } },
    });
    if (!existing) throw error;
    return NextResponse.json({ participant: existing, duplicate: true }, { status: 200 });
  }

  await auditLog(admin.user.id, "session.participant.add", "SessionParticipant", id, {
    sessionId: id,
    playerId: profile!.id,
    actorId: admin.user.id,
    walkIn: decision.walkIn,
    status,
  });
  return NextResponse.json({ participant, duplicate: false }, { status: 201 });
}
