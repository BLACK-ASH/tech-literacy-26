# Root Cause Evidence

Observed on `origin/main` (`3308e93`) before implementation.

## Solo registration is accepted for team events

- `app/api/events/[id]/register/route.ts:10-12` loads the event and only checks existence and `registrationOpen`.
- `app/api/events/[id]/register/route.ts:28-31` creates `EventRegistration` with no team reference or team-event rule.
- `components/event-registration.tsx:35-41` offers the same Register button for every event.
- `lib/event-page-data.ts:58-66` derives `registered` solely from an `EventRegistration` row.

Root cause: team participation type is display metadata only; no server path associates a registration with a team.

## Manage team returns 404

- `components/event-details/lackathon-detail.tsx:75-77` links to `/dashboard/teams`.
- `components/event-details/event-detail-fallback.tsx:23-26` links to `/dashboard/teams`.
- `app/dashboard/` contains only `layout.tsx` and `page.tsx`; there is no `app/dashboard/teams/page.tsx`.
- Team management actually lives in `app/dashboard/page.tsx:106-145`.

Root cause: stale links to a route that no longer exists after dashboard consolidation.

## Player lookup is not name-based and duplicates are only partially guarded

- `components/invite-form.tsx:9,15-19,32` sends only `rollNumber`.
- `app/api/teams/[id]/invitations/route.ts:10-25` resolves an exact `inviteeId` or exact `rollNumber`; there is no `playerName` search.
- `app/api/admin/players/route.ts:9-21` has a `fullName`/`playerName`/`rollNumber` search pattern, but requires admin.
- `prisma/schema.prisma:18-21,34-37` makes `rollNumber` unique but leaves `playerName` non-unique.

Root cause: the player-facing invite path was built around a unique identifier users do not naturally know, with no name-search candidates or stable-id selection.

## Invitation acceptance is correct but participation eligibility is absent

- `app/api/invitations/[id]/accept/route.ts:10-36` correctly checks invitation ownership, status, cap, and duplicate team membership.
- `app/api/invitations/[id]/accept/route.ts:38-44` atomically creates `TeamMember` and marks the invitation accepted.
- `app/api/sessions/join/route.ts:22-27` checks only `EventRegistration`; it never reads `TeamMember`, `TeamInvitation`, team status, or team size.
- `app/api/teams/[id]/invitations/route.ts:18` and `app/api/invitations/[id]/accept/route.ts:26-28` hardcode max size 4.
- `lib/teams.ts:9-12` hardcodes minimum size 2 but only at registration close.

Root cause: acceptance controls membership, but the participation gate treats any active registration as sufficient.

## Ordering conflict resolved

- `app/api/teams/route.ts:37-42` currently requires an active registration before team creation.
- Making registration require a team would deadlock if that prerequisite remained.
- Decision: team creation for a team event creates the leader's registration in the same server flow; pending invitees may register while unaccepted, but participation requires accepted membership and minimum team size. No schema migration is needed because team association can be derived from existing `TeamMember` and `TeamInvitation` rows.
