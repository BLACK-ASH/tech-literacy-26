# Design

## Context

The current registration flow accepts individual registrations for events regardless of team format, team creation/invitation does not expose a dependable display-name lookup, and dashboard team-management navigation resolves to a missing route. Invitation acceptance and team size are not enforced at the participation gate. See `proposal.md` and the `team-event-registration` delta spec for the observable contract.

The implementation is a focused bug fix in an existing Next.js/Prisma application. It MUST not assume or introduce a new stack, and it MUST not enable live arena operations.

## Goals / Non-Goals

**Goals:**

- Enforce team-only registration on the server so UI changes cannot bypass it.
- Reuse existing event, registration, team, invitation, and participant data.
- Reuse existing dashboard and team UI patterns rather than adding a parallel flow.
- Keep pending invitations compatible with registration while blocking participation until eligibility is satisfied.
- Show team identity and status consistently on event detail, team creation, and dashboard surfaces.
- Cover each behavior change with automated tests.

**Non-Goals:**

- No schema migration unless root-cause investigation proves persisted state is missing.
- No new admin event creation/deletion flow.
- No broad public event-detail redesign or auth changes; adding the team summary to the existing team event detail shell is in scope.
- No arena feature rollout, scoring changes, or Judge0 work.

## Decisions

1. **Server-side rule at the registration boundary.** The registration API SHALL classify the event and reject individual registration for team events before creating a registration. The UI can surface the same rule early, but it is not the authority. Alternative considered: UI-only disabling; rejected because direct API requests would still register solo players.

2. **One shared eligibility helper.** Team acceptance state and minimum size SHALL be evaluated in one server-side helper used by both team registration and the session/arena participation gate. A player is eligible only after their invitation is accepted (they are a `TeamMember`) and their team has at least the shared minimum of two accepted members. Alternative considered: duplicating checks in each route; rejected because it would let the two paths drift.

3. **Registration without a new schema field.** Existing `TeamMember` and `TeamInvitation` rows are the source of team association. Team creation for a team event creates the leader's registration in the same server flow, replacing the old "must register before creating a team" requirement. Pending invitees can register while their invitation is unaccepted but cannot participate. Alternative considered: adding `teamId` to `EventRegistration`; rejected as unnecessary schema and migration work for this fix.

4. **Existing dashboard sections are the management destination.** The broken team links SHALL target the existing dashboard team-management sections rather than adding a new page. Alternative considered: adding `/dashboard/teams`; rejected because team management already lives inline on `/dashboard`.

5. **Display-name search uses existing user data.** Team creation/invitation SHALL query existing player display names and return stable identifiers alongside them. Duplicate selection SHALL be filtered or rejected at both UI and server validation. Alternative considered: introducing a separate player directory; rejected as unnecessary.

6. **One compact team summary surface.** Event detail, team creation, and dashboard SHALL reuse the same summary fields: team name, leader, accepted members, pending invitations, and eligibility. Alternative considered: showing different fields per surface; rejected because players would see conflicting team status.

7. **Team event rosters use team identity.** The public roster SHALL be derived from active registrations but SHALL display the associated team name for team events, deduplicated by team, while individual events keep player display names. Existing `TeamMember` and `TeamInvitation` rows provide the association; no registration schema change is needed. Alternative considered: exposing every player name; rejected because the requested team registration result is ambiguous when several members register for one team.

8. **No destructive data change.** Existing registrations and teams remain as-is. If invalid prior registrations exist, they are reported rather than silently deleted.

## Risks / Trade-offs

- [Event classification may be implicit in event metadata] → Verify the current data shape before coding; centralize classification so a later schema change has one place to land.
- [Minimum team size may vary by event] → Read the configured value from the existing event data; do not hard-code a universal minimum unless the project already does so.
- [Pending invitations can produce partially formed teams] → Allow registration but make participation conditional, matching the requested behavior.
- [Changing a dashboard route can affect other links] → Grep all references to the route and update only the broken destination.
- [Display names may not be globally unique] → Return stable user IDs with names and block duplicate IDs even when names match.

## Migration Plan

No data migration is planned. Deploy the feature branch through the normal review and integration path, run the full test/lint/build suite, then smoke-test team registration, manage-team navigation, invitation acceptance, and the participation gate. Rollback is a normal branch revert because no destructive migration is involved.

## Open Questions

None that block the task breakdown. Exact file names and the precise source of event team type/minimum size are part of implementation investigation, not externally observable contract decisions.
