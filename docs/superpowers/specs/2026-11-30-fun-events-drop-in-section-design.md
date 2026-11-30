# Fun Events Drop-In Section — Design

## Intent

The user wants the landing page to tell visitors they will not be bored: a fun event happens alongside the six main competitions. After the user updated `EVENTS_DETAILS.md` with event #7, this is **CODEQUEST — Tech Treasure Relay**, a team-based indoor investigation game in the computer lab. It requires **no registration at all** — a visitor only has to be present — and the copy encourages them to take part. The placement is agreed: after the six main event sections, before the schedule.

## Goals

- Add one separate, code-backed homepage section that names CODEQUEST, gives grounded facts, and communicates: no registration, just be present, join in.
- Keep it visually consistent with the existing public landing page.
- Keep the change minimal: no database, schema, admin, auth, or registration-flow changes.

## Non-goals

- No new `Event` record, slug, detail page, schedule row, or admin-editable field for CODEQUEST.
- No registration or unregistration control, link, or prompt.

## Anti-goals

- Inventing facts not in `EVENTS_DETAILS.md`: total duration, turn length, exact reporting time, venue beyond the computer lab, scoring sheet details, or extra puzzle types.
- Making the section look like a seventh registered competition with a `/events/<slug>` link.
- Hiding the message inside the schedule instead of giving it its own section.

## Constraints

- Insert in `app/page.tsx` immediately after `LackathonSection` and before `HomeSchedule`.
- Use the existing `landing-section` class and `HomeReveal` component; add no new CSS file or motion system.
- Copy constants live in `lib/home-content.ts`, matching the existing editorial-copy pattern, and use only facts from the updated `EVENTS_DETAILS.md`.
- The e2e assertion for homepage `data-section` order must be updated to include `fun-events` between `event-lackathon` and `schedule`.
- This is a behavior/content change, so an OpenSpec change (`fun-events-drop-in-section`) with proposal, delta spec, and owned tasks must be created before implementation.
- Environment readiness was verified: `scripts/agentic-doctor.sh` reported `READY`, exit `0`, with a usable model.

## Approaches

1. **Standalone drop-in section (chosen).** New server component using `landing-section` + `HomeReveal`, with copy from `lib/home-content.ts`. Smallest change that says "no registration, just be present" without implying a formal registered event. Trade-off: no bespoke artwork or pinning, so it reads as an invitation rather than a competition.
2. **Full event-world treatment.** Reuse pinned motion and custom art from the six competition sections. Rejected: heavier, and visually implies a registered seventh event with a detail page.
3. **Extra schedule row.** Rejected: not a separate section and would fabricate a scheduled slot.

## Implementation outline

- `lib/home-content.ts` — add `FUN_EVENTS_EYEBROW`, `FUN_EVENTS_HEADLINE`, `FUN_EVENTS_BODY`, `FUN_EVENTS_NUDGE`.
  - Eyebrow: `NO REGISTRATION. JUST BE PRESENT.`
  - Headline: `CODEQUEST — TECH TREASURE RELAY`
  - Body: `A team-based indoor treasure hunt in the computer lab. Find clues, decode puzzles and pass the relay to your teammates. No registration — just show up and join in.`
  - Nudge: `Bring your curiosity. Take a turn. Solve it together.`
- `components/public/home-sections/fun-events-section.tsx` — server component rendering `<section data-section="fun-events" className="landing-section ..." aria-labelledby="fun-events-title">` with `HomeReveal` and the four copy constants. No links.
- `app/page.tsx` — import and render it unconditionally between `LackathonSection` and `HomeSchedule` (it is not DB-backed).
- `tests/home-fun-events.test.ts` — static-render assertions for section marker, copy, and absence of `/register` or `/events/<slug>` links inside the section.
- `tests/e2e.mjs` — insert `fun-events` in the expected homepage section order and assert the headline is present.
- `openspec/changes/fun-events-drop-in-section/` — proposal, `specs/public-website/spec.md` delta, design, and tasks with owner `opencode/big-pickle`, dependencies, affected files, and verification criteria.

## Verification

Run in the worktree: `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`, `openspec validate fun-events-drop-in-section`. Confirm the e2e section-order assertion passes with `fun-events` after `event-lackathon` and before `schedule`.

## Left to the builder

Exact microcopy polish and spacing classes may be adjusted while preserving the four agreed messages (CODEQUEST exists, no registration, just be present, take part). No other decisions are open.
