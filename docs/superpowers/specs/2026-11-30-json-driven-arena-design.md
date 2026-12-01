# JSON-driven arena design — 2026-11-30

## Intent

Players currently reach every event through the same generic code arena, even though quiz and typing clients already exist. Event content and scoring settings are authored through an admin “Challenges & Scoring” page, which the owner wants removed. The source of truth should instead be one JSON file per event in the repository, containing the event's questions and their marks; the arena handles the rest of the experience.

The outcome: joining a session sends the player to the correct arena for that event, all playable content comes from repo JSON at seed time, and no admin page is needed to author challenges or questions.

Text sketch:

```text
Join with pass code  →  resolve event slug  →  /arena/<id>   (code / bug-hunt)
                                           →  /quiz/<id>    (tech quiz)
                                           →  /typing/<id>  (keyboard ninjas)
                                           →  /arena/<id>   (manual events, lobby only)

prisma/arena-content/<slug>.json  →  seed  →  existing Challenge / QuizQuestion / TypingPassage rows

Arena session creation and join: code-rush, bug-hunt, tech-quiz-arena, keyboard-ninjas only.
UI Battle and Lackathon remain public events but have no arena session, pass code, or arena page.
```

## Goals

- Route each canonical event to its correct arena experience.
- Add one JSON file per arena event with questions/challenges/passages and marks, loaded by the existing seed command.
- Remove the admin Challenges navigation item and authoring page.
- Request fullscreen on the player's explicit arena entry action and add best-effort inspect deterrents.
- Keep scoring, hidden-test safety, participant status, and session lifecycle behavior intact.
- Add focused tests for JSON validation, routing, and structural removal.

## Non-goals

- No new admin console/session history work; that is the next change.
- No schema migration or new dependency.
- No admin JSON editor or upload screen.
- No reliable DevTools lock; managed kiosk/browser policy is out of scope.
- No changes to public event detail pages, auth, or session start/stop behavior. Pass-code join is restricted to arena events as described above.
- No database seed or browser smoke is run against the live manual-test database without the owner's explicit permission.

## Approaches

1. **Chosen — repo JSON seeded into existing models, plus a routing helper.** Keep the existing `Challenge`, `TestCase`, `QuizQuestion`, `TypingPassage`, and `ScoringConfig` tables; seed them from deterministic JSON files with stable IDs. Add a small helper that maps event slug to arena route, and use it from join/dashboard while guarding the three existing arena pages against mismatched slugs. Lowest risk: no migration, existing scoring and hidden-test filtering stay in place.
2. Admin textarea or file upload that stores JSON at runtime. More flexible for non-developers, but adds a new admin surface, validation/audit paths, and conflicts with the chosen repo-JSON decision.
3. Hard-coded per-event content in TypeScript components. Fewer moving parts at first, but content is not a JSON source of truth and duplicates the database models.

## Decisions

- Add `prisma/arena-content/<slug>.json` for the four arena events only: `code-rush`, `bug-hunt`, `tech-quiz-arena`, `keyboard-ninjas`. Each file has a small, validated shape: `slug`, `mode` (`code`, `quiz`, or `typing`), `scoring`, and the relevant arrays. Code/bug-hunt challenges carry `points` and sample/hidden test cases; quiz questions carry `points`, options, and `correctOption`; typing passages carry ordered text. Content is deterministic small test data with marks, not real competition questions; real content can replace the files later.
- Add `lib/arena-content.ts` as a pure loader/validator using the project's existing Zod dependency. It reads one JSON file by slug, validates it, and returns a typed config. No new package.
- Seed scoring explicitly from JSON: `partialCreditMode: "ratio"`, `penaltyPerFailure: 2`, `quizNegativeMarking: 0`, `leaderboardVisible: true` for all four arena events. Typing keeps its existing WPM/accuracy scoring; no separate marks field is added to typing passages.
- Extend `prisma/seed.ts` with `seedArenaContent()` that runs unconditionally after `seedEvents()`. For each of the four arena event IDs it deletes existing `Challenge`, `QuizQuestion`, and `TypingPassage` rows, then upserts JSON content with stable `seed:<slug>:<kind>:<n>` IDs and replaces test cases for seeded challenges. This makes JSON the sole source of arena content for those events. Existing arena-user seeding stays opt-in behind `SEED_ARENA_USERS`.
- Add `lib/arena-routing.ts` with `arenaPathForEvent(slug, sessionId)`: code-rush and bug-hunt → `/arena/<id>`, tech-quiz-arena → `/quiz/<id>`, keyboard-ninjas → `/typing/<id>`. Use it in `app/join/page.tsx` and `app/dashboard/page.tsx`. Guard the generic, quiz, and typing pages so a manually typed URL with the wrong slug redirects to the correct route.
- Restrict arena sessions to those four slugs: the admin session-create form and session API reject `ui-battle` and `lackathon`, and `app/join/page.tsx` plus dashboard arena links only offer arena entry for arena events. UI Battle and Lackathon keep their public event detail pages and registration, but have no pass-code session, no arena page, and no arena entry link. Public event pages are unchanged.
- Remove `app/admin/challenges/page.tsx` and the `Challenges` item in `lib/admin-navigation.ts`. Existing server actions and admin APIs are left in place for compatibility in this change; the owner-facing authoring surface is gone. A later change can remove the unused endpoints.
- Fullscreen is requested only after a successful join/check-in and immediately before arena navigation, via a small shared client action, because browsers require a user gesture. It is never requested on a failed pass code or an unauthenticated attempt. If the request is denied, the player still enters the arena. `SessionGuard` already observes fullscreen state; exiting fullscreen continues through the existing incident path.
- Add best-effort deterrents inside the live arena only: suppress the context menu and common DevTools shortcut keys, and keep selection/copy discouraged. These are not security controls and must not break keyboard navigation or accessibility. No window-size or timing heuristics that could falsely flag a player.
- Existing scoring functions remain the single source of score computation. JSON supplies marks through `points` and scoring settings; the arena still computes final results from attempts at stop, as before.

## Constraints / compatibility

- Reuse existing models and APIs; no schema or migration.
- Seed replacement is destructive only for the four canonical arena event IDs; other events and user records are untouched.
- UI Battle and Lackathon have no arena session or arena entry; this does not remove their public event pages or registration.
- Preserve hidden-test filtering: hidden tests stay server-side and are never sent to the browser.
- Preserve quiz `correctOption` filtering and typing WPM/accuracy behavior.
- Preserve session lifecycle, participant admission, timeout, incident, and exit behavior.
- No GSAP added; existing animation code is untouched.
- Update tests that assert the Challenges page/nav exist, and add new tests for the loader, validator, routing helper, fullscreen/deterrent markers, and seed wiring.
- OpenSpec change is mandatory before implementation; it will carry proposal, delta spec, design, and tasks.

## What is left to the builder

Create the OpenSpec change and task-by-task plan, then implement in this order: JSON loader/validator and fixtures, seed wiring, routing and guards, admin authoring removal, fullscreen/deterrents, then verification. Any visual polish beyond correct routing and existing event accents is out of scope.
