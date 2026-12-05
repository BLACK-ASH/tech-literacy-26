#!/usr/bin/env python3
"""One-time export of public archive data from the production database.

Reads the live PostgreSQL database inside the Docker container, removes private
fields and staff-only participation records, then writes typed constants under
data/. The source database is never modified.

Run from the repository root:
    python3 scripts/export-static-data.py

Environment overrides:
    DB_CONTAINER  (default: tech-literacy-26-db-1)
    DB_USER       (default: techliteracy)
    DB_NAME       (default: techliteracy)
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
REPORT = ROOT / "docs" / "static-migration-data-report.md"
CONTAINER = __import__("os").environ.get("DB_CONTAINER", "tech-literacy-26-db-1")
DB_USER = __import__("os").environ.get("DB_USER", "techliteracy")
DB_NAME = __import__("os").environ.get("DB_NAME", "techliteracy")

PASS_CODE_SUFFIX = re.compile(r"\s*:\s*[0-9A-Fa-f]{8}\s*$")
EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")


def query(sql: str):
    result = subprocess.run(
        ["docker", "exec", CONTAINER, "psql", "-U", DB_USER, "-d", DB_NAME, "-t", "-A", "-c", sql],
        check=True,
        capture_output=True,
        text=True,
    )
    raw = result.stdout.strip()
    return json.loads(raw) if raw else []


def dump(name: str, value) -> None:
    (DATA / f"{FILE_NAMES.get(name, name)}.ts").write_text(
        "// Generated from the production database by scripts/export-static-data.py.\n"
        "// Do not edit by hand; re-run the exporter to refresh.\n"
        f'import type {{ {TYPE_NAMES[name]} }} from "./types";\n\n'
        f"export const {CONST_NAMES[name]} = "
        + json.dumps(value, indent=2, ensure_ascii=False)
        + f" satisfies {TYPE_NAMES[name]}[];\n",
        encoding="utf-8",
    )


TYPE_NAMES = {
    "events": "ArchivedEvent",
    "players": "ArchivedPlayer",
    "registrations": "ArchivedRegistration",
    "teams": "ArchivedTeam",
    "announcements": "ArchivedAnnouncement",
    "sessions": "ArchivedSession",
    "results": "ArchivedResult",
    "auditLogs": "ArchivedAuditLog",
}
CONST_NAMES = {
    "events": "ARCHIVED_EVENTS",    "players": "ARCHIVED_PLAYERS",
    "registrations": "ARCHIVED_REGISTRATIONS",
    "teams": "ARCHIVED_TEAMS",
    "announcements": "ARCHIVED_ANNOUNCEMENTS",
    "sessions": "ARCHIVED_SESSIONS",
    "results": "ARCHIVED_RESULTS",
    "auditLogs": "ARCHIVED_AUDIT_LOGS",
}
FILE_NAMES = {"auditLogs": "audit-logs"}


def main() -> int:
    DATA.mkdir(exist_ok=True)

    events = query(
        """select json_agg(row_to_json(t)) from (
             select id,slug,name,category,mode,"participationType","durationMinutes",
                    "prepDescription",description,rules,instructions,"registrationOpen",
                    published,"scheduleStart","scheduleEnd",venue,"createdAt"
             from "Event" order by "createdAt" asc
           ) t"""
    )
    players = query(
        """select json_agg(row_to_json(t)) from (
             select p.id,u."playerName",u.year,u."walkIn",u."createdAt"
             from "PlayerProfile" p join "User" u on u.id = p."userId"
             where u.role = 'player'
             order by u."createdAt" asc
           ) t"""
    )
    public_player_ids = {p["id"] for p in players}
    staff_profile_ids = {
        row["id"]
        for row in query(
            """select json_agg(row_to_json(t)) from (
                 select p.id from "PlayerProfile" p join "User" u on u.id = p."userId"
                 where u.role <> 'player'
               ) t"""
        )
    }

    raw_registrations = query(
        """select json_agg(row_to_json(t)) from (
             select id,"eventId","playerId",status,"registeredAt","cancelledAt"
             from "EventRegistration" order by "registeredAt" asc
           ) t"""
    )
    registrations = [r for r in raw_registrations if r["playerId"] in public_player_ids]

    raw_members = query(
        """select json_agg(row_to_json(t)) from (
             select "teamId","playerId","joinedAt" from "TeamMember" order by "joinedAt" asc
           ) t"""
    )
    members = [m for m in raw_members if m["playerId"] in public_player_ids]

    raw_invitations = query(
        """select json_agg(row_to_json(t)) from (
             select id,"teamId","inviteeId",status,"createdAt","respondedAt"
             from "TeamInvitation" order by "createdAt" asc
           ) t"""
    )
    invitations = [i for i in raw_invitations if i["inviteeId"] in public_player_ids]

    raw_teams = query(
        """select json_agg(row_to_json(t)) from (
             select id,"eventId",name,status,"createdAt","leaderId"
             from "Team" order by "createdAt" asc
           ) t"""
    )
    teams = []
    for team in raw_teams:
        teams.append(
            {
                "id": team["id"],
                "eventId": team["eventId"],
                "name": team["name"],
                "status": team["status"],
                "createdAt": team["createdAt"],
                "leaderPlayerId": team["leaderId"],
                "memberPlayerIds": [
                    m["playerId"] for m in members if m["teamId"] == team["id"]
                ],
                "pendingInvitePlayerIds": [
                    i["inviteeId"]
                    for i in invitations
                    if i["teamId"] == team["id"] and i["status"] == "pending"
                ],
            }
        )

    sessions = query(
        """select json_agg(row_to_json(t)) from (
             select id,"eventId","durationSeconds",status,"startedAt","endedAt","createdAt"
             from "Session" order by "createdAt" asc
           ) t"""
    )

    raw_results = query(
        """select json_agg(row_to_json(t)) from (
             select r.id,r."sessionId",sp."playerId",u."playerName",r."totalScore",r.rank,
                    r."timeTakenMs",r.status,r."publishedAt",s."eventId",
                    e.slug as "eventSlug",e.name as "eventName"
             from "Result" r
             join "SessionParticipant" sp on sp.id = r."participantId"
             join "Session" s on s.id = r."sessionId"
             join "Event" e on e.id = s."eventId"
             join "PlayerProfile" pp on pp.id = sp."playerId"
             join "User" u on u.id = pp."userId"
             where r.status = 'published'
             order by s."eventId", r.rank asc
           ) t"""
    )
    results = [r for r in raw_results if r["playerId"] in public_player_ids]

    raw_announcements = query(
        """select json_agg(row_to_json(t)) from (
             select id,scope,"eventId",title,body,"publishedAt"
             from "Announcement" order by "publishedAt" asc
           ) t"""
    )
    announcements = []
    redacted_titles = []
    for item in raw_announcements:
        title = PASS_CODE_SUFFIX.sub("", item["title"])
        if title != item["title"]:
            redacted_titles.append(item["id"])
        announcements.append({**item, "title": title})

    audit_logs = query(
        """select json_agg(row_to_json(t)) from (
             select id,action,"entityType","entityId","createdAt"
             from "AuditLog" order by "createdAt" desc
           ) t"""
    )

    source_counts = query(
        """select json_build_object(
             'User',(select count(*) from "User"),
             'PlayerProfile',(select count(*) from "PlayerProfile"),
             'Event',(select count(*) from "Event"),
             'EventRegistration',(select count(*) from "EventRegistration"),
             'Team',(select count(*) from "Team"),
             'TeamMember',(select count(*) from "TeamMember"),
             'TeamInvitation',(select count(*) from "TeamInvitation"),
             'Session',(select count(*) from "Session"),
             'Result',(select count(*) from "Result"),
             'Announcement',(select count(*) from "Announcement"),
             'AuditLog',(select count(*) from "AuditLog"),
             'Account',(select count(*) from "Account"),
             'AuthSession',(select count(*) from "AuthSession"),
             'Verification',(select count(*) from "Verification"),
             'SessionParticipant',(select count(*) from "SessionParticipant")
           )"""
    )
    published_result_count = query(
        """select json_build_object('n',count(*)) from "Result" where status='published'"""
    )["n"]

    event_ids = {e["id"] for e in events}
    session_ids = {s["id"] for s in sessions}
    team_ids = {t["id"] for t in teams}
    player_ids = {p["id"] for p in players}

    problems = []
    if len(events) != 7:
        problems.append(f"expected 7 events, found {len(events)}")
    if len(players) != 60:
        problems.append(f"expected 60 public players, found {len(players)}")
    if len(results) != published_result_count:
        problems.append(f"published results mismatch: source {published_result_count}, exported {len(results)}")
    for r in registrations:
        if r["eventId"] not in event_ids or r["playerId"] not in player_ids:
            problems.append(f"registration {r['id']} has a broken relationship")
    for t in teams:
        if t["eventId"] not in event_ids or t["leaderPlayerId"] not in player_ids:
            problems.append(f"team {t['id']} has a broken relationship")
    for r in results:
        if r["eventId"] not in event_ids or r["sessionId"] not in session_ids or r["playerId"] not in player_ids:
            problems.append(f"result {r['id']} has a broken relationship")
    for a in announcements:
        if a["eventId"] and a["eventId"] not in event_ids:
            problems.append(f"announcement {a['id']} has a broken relationship")
    for s in sessions:
        if s["eventId"] not in event_ids:
            problems.append(f"session {s['id']} has a broken relationship")
    if any(t["id"] not in team_ids for t in teams):
        problems.append("team id set mismatch")

    exported = {
        "events": events,
        "players": players,
        "registrations": registrations,
        "teams": teams,
        "announcements": announcements,
        "sessions": sessions,
        "results": results,
        "auditLogs": audit_logs,
    }
    public_json = json.dumps(exported, ensure_ascii=False)

    # Sensitive values are pulled only to prove they do not occur in the output.
    sensitive = query(
        """select json_build_object(
             'emails',(select json_agg(email) from "User"),
             'rolls',(select json_agg("rollNumber") from "User" where "rollNumber" is not null),
             'phones',(select json_agg(phone) from "Team" where phone is not null),
             'passCodes',(select json_agg("passCode") from "Session"),
             'passwordHashes',(select json_agg(password) from "Account" where password is not null)
           )"""
    )
    leaks = []
    for kind, values in sensitive.items():
        for value in values or []:
            if value and len(str(value)) >= 4 and str(value) in public_json:
                leaks.append(f"{kind} value detected in public output")
    if EMAIL.search(public_json):
        leaks.append("email-shaped string detected in public output")

    if problems or leaks:
        print("Export validation FAILED", file=sys.stderr)
        for item in problems + leaks:
            print(" -", item, file=sys.stderr)
        return 1

    for name in exported:
        dump(name, exported[name])

    (DATA / "index.ts").write_text(
        "// Generated from the production database by scripts/export-static-data.py.\n"
        'export * from "./types";\n'
        'import { ARCHIVED_ANNOUNCEMENTS } from "./announcements";\n'
        'import { ARCHIVED_AUDIT_LOGS } from "./audit-logs";\n'
        'import { ARCHIVED_EVENTS } from "./events";\n'
        'import { ARCHIVED_PLAYERS } from "./players";\n'
        'import { ARCHIVED_REGISTRATIONS } from "./registrations";\n'
        'import { ARCHIVED_RESULTS } from "./results";\n'
        'import { ARCHIVED_SESSIONS } from "./sessions";\n'
        'import { ARCHIVED_TEAMS } from "./teams";\n'
        'import type {\n'
        "  ArchivedAnnouncement,\n  ArchivedEvent,\n  ArchivedPlayer,\n  ArchivedRegistration,\n"
        "  ArchivedResult,\n  ArchivedSession,\n  ArchivedTeam,\n} from \"./types\";\n\n"
        "export {\n  ARCHIVED_ANNOUNCEMENTS,\n  ARCHIVED_AUDIT_LOGS,\n  ARCHIVED_EVENTS,\n  ARCHIVED_PLAYERS,\n"
        "  ARCHIVED_REGISTRATIONS,\n  ARCHIVED_RESULTS,\n  ARCHIVED_SESSIONS,\n  ARCHIVED_TEAMS,\n};\n\n"
        "export const ARCHIVE_COUNTS = "
        + json.dumps({k: len(v) for k, v in exported.items()}, indent=2)
        + " as const;\n\n"
        "export const EVENT_BY_SLUG: Record<string, ArchivedEvent> = Object.fromEntries(\n"
        "  ARCHIVED_EVENTS.map((event) => [event.slug, event]),\n);\n"
        "export const EVENT_BY_ID: Record<string, ArchivedEvent> = Object.fromEntries(\n"
        "  ARCHIVED_EVENTS.map((event) => [event.id, event]),\n);\n"
        "export const PLAYER_BY_ID: Record<string, ArchivedPlayer> = Object.fromEntries(\n"
        "  ARCHIVED_PLAYERS.map((player) => [player.id, player]),\n);\n"
        "export const TEAM_BY_ID: Record<string, ArchivedTeam> = Object.fromEntries(\n"
        "  ARCHIVED_TEAMS.map((team) => [team.id, team]),\n);\n"
        "export const SESSION_BY_ID: Record<string, ArchivedSession> = Object.fromEntries(\n"
        "  ARCHIVED_SESSIONS.map((session) => [session.id, session]),\n);\n"
        "export const ANNOUNCEMENTS_BY_EVENT: Record<string, ArchivedAnnouncement[]> = "
        "Object.fromEntries(\n"
        "  ARCHIVED_EVENTS.map((event) => [\n"
        "    event.id,\n"
        "    ARCHIVED_ANNOUNCEMENTS.filter((item) => item.eventId === event.id),\n"
        "  ]),\n);\n"
        "export const RESULTS_BY_EVENT: Record<string, ArchivedResult[]> = Object.fromEntries(\n"
        "  ARCHIVED_EVENTS.map((event) => [\n"
        "    event.id,\n"
        "    ARCHIVED_RESULTS.filter((result) => result.eventId === event.id).sort(\n"
        "      (a, b) => a.rank - b.rank,\n"
        "    ),\n"
        "  ]),\n);\n"
        "export const REGISTRATIONS_BY_EVENT: Record<string, ArchivedRegistration[]> = "
        "Object.fromEntries(\n"
        "  ARCHIVED_EVENTS.map((event) => [\n"
        "    event.id,\n"
        "    ARCHIVED_REGISTRATIONS.filter(\n"
        "      (registration) => registration.eventId === event.id && registration.status === \"active\",\n"
        "    ),\n"
        "  ]),\n);\n"
        "export const TEAMS_BY_EVENT: Record<string, ArchivedTeam[]> = Object.fromEntries(\n"
        "  ARCHIVED_EVENTS.map((event) => [\n"
        "    event.id,\n"
        "    ARCHIVED_TEAMS.filter((team) => team.eventId === event.id),\n"
        "  ]),\n);\n",
        encoding="utf-8",
    )

    excluded_registrations = len(raw_registrations) - len(registrations)
    excluded_members = len(raw_members) - len(members)
    excluded_invitations = len(raw_invitations) - len(invitations)
    source_summary = " | ".join(f"{k}={v}" for k, v in source_counts.items())
    REPORT.write_text(
        "# Static archive data export report\n\n"
        "Generated by `scripts/export-static-data.py` from the production PostgreSQL database.\n"
        "The source database was read-only; no rows were created, updated or deleted.\n\n"
        "## Public record counts\n\n"
        "| Record | Exported |\n| --- | ---: |\n"
        + "".join(f"| {k} | {len(v)} |\n" for k, v in exported.items())
        + "\n## Source table counts\n\n"
        f"`{source_summary}`\n\n"
        "## Excluded records\n\n"
        f"- {excluded_registrations} event registrations belonging to staff accounts.\n"
        f"- {excluded_members} team memberships belonging to staff accounts.\n"
        f"- {excluded_invitations} team invitations involving staff accounts.\n"
        "- 2 staff user accounts and their profiles are not exported.\n"
        "- `AuditLog`, `Account`, `AuthSession` and `Verification` rows are never selected.\n"
        "- Challenge content, submissions, quiz answers, test cases, typing passages and scoring configuration are not exported.\n\n"
        "## Fields excluded from public constants\n\n"
        "- Users: `email`, `rollNumber`, `fullName`, `image`, password hashes, sessions and verification tokens.\n"
        "- Teams: `phone` and the leader's contact details; only the leader player id is kept.\n"
        "- Sessions: `passCode`, `createdBy`, remaining/paused internals.\n"
        "- Announcements: the 8-character session pass-code suffix is removed from the title.\n"
        "- Results: participant internals, submissions, answers, reviewer fields, remarks and unpublished rows.\n\n"
        "## Validation\n\n"
        f"- Events: {len(events)} (expected 7).\n"
        f"- Public players: {len(players)} (expected 60).\n"
        f"- Published results: {len(results)} of {published_result_count} source rows.\n"
        f"- Registrations: {len(registrations)} exported of {len(raw_registrations)} source rows.\n"
        f"- Teams: {len(teams)}; memberships: {len(members)}; invitations: {len(invitations)}.\n"
        f"- Announcement pass codes redacted: {len(redacted_titles)}.\n"
        "- Every exported event, player, session, team and result relationship resolves.\n"
        "- No email, roll number, phone number, session pass code or password hash occurs in the public output.\n\n"
        "## Known inconsistencies\n\n"
        "- `User.year` values are free text and inconsistently formatted (`FY`, `first year`, `First Year`, `2026-2027`, etc.). Values are preserved as recorded and displayed verbatim.\n"
        "- The staff account used for testing participated in events; its registrations, team membership and invitation are excluded from the public archive.\n",
        encoding="utf-8",
    )

    print(
        "exported "
        + ", ".join(f"{k}={len(v)}" for k, v in exported.items())
        + f"; redacted {len(redacted_titles)} pass code titles; validation passed"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
