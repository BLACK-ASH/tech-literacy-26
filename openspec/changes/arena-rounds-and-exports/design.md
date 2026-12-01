# Design

## Context

See `proposal.md` for the required outcome. The arena already has event routing, JSON fixtures, a deterministic seed, live run/submit/quiz/typing endpoints, per-participant drafts, and session results recomputation. The owners need the competition format the event was designed for: three rounds, richer code/debug content, a per-player finish, random per-session content, table-based result review, and exports.

The repository continues to use its existing Next.js App Router, React client components, Prisma, Zod, Judge0, and node:test stack. No stack decision is introduced.

## Goals / Non-Goals

**Goals:**

- Every arena presents three rounds with increasing difficulty and points.
- Code Rush loads an initial function; Bug Hunt loads intentionally faulty code.
- Each session draws round content deterministically from static pools, so reloads are stable while different sessions differ.
- A player can finish their own participation after all arena work is attempted; finishing computes their result and leaves the live session running for others.
- Result review is table-based, sorted by points, and admins can export registrations and results as CSV.

**Non-Goals:**

- A database migration, per-session assignment table, or new scoring model.
- Stopping the live session, ending other participants, or auto-finishing a player.
- A JavaScript framework change, new dependency, or multi-language starter code. Starter/faulty snippets are authored in JavaScript; other languages remain available with an empty editor.
- Editing static content from the admin UI beyond the existing challenge/quiz/typing editors.

## Decisions

### Rounds are encoded in the existing `order` field

Use `order = (round - 1) * 1000 + index` for challenges, quiz questions, and typing passages. `roundOf(order) = Math.floor(order / 1000) + 1`. This groups rows into three rounds without a schema change. Rounds are ordered by `order`; points and difficulty are stored on each row and increase by round.

Alternative considered: add a `round` column and per-session assignment table. Rejected because it requires a migration and dynamic rows for a one-day event; the existing order metadata is sufficient.

### Deterministic per-session selection

Add `lib/arena-rounds.ts` with:

- `roundOf(order): number`
- `selectSessionRounds<T extends { id: string; order: number }>(items, sessionId, perRound, roundCount = 3): T[][]`

Each round's candidates are ranked by a stable string hash of `${sessionId}:${item.id}`, then by `order` and `id`, and the first `perRound` are used. The same session always receives the same set and order; different session ids receive different sets and order. Selection runs server-side in the arena page and the arena APIs, so clients never need the pool.

Round sizes:

- Code Rush and Bug Hunt: 3 challenges per round (the static file contains exactly that round's set; hashing randomizes presentation order).
- Tech Quiz: 15 questions per round drawn from 18 per round.
- Keyboard Ninjas: 1 passage per round drawn from 2 per round, with longer passages each round.

Alternative considered: a Math.random shuffle at request time. Rejected because a reload could show different questions and change a player's answers mid-session.

### Starter and faulty code live in challenge `content`

Code Rush fixtures store `content: { starterCode: { javascript: "..." } }`. Bug Hunt fixtures store `content: { faultyCode: { javascript: "..." } }`. The arena client loads this when a challenge is selected and no draft exists. Existing drafts still win, so returning players keep their edits. Other languages fall back to an empty editor because only JavaScript snippets are authored.

Alternative considered: a new `starterCode` column. Rejected as a migration for data the existing `content` JSON already carries.

### Finish is per participant and requires attempted work

Add `lib/arena-completion.ts` with `completionStatus(sessionId, participantId)` that selects the session's rounds and checks:

- every selected challenge has at least one completed `submit` submission,
- every selected quiz question appears with an answer in the participant's latest attempt (or the attempt is finalized),
- every selected typing passage has an attempt.

Add `POST /api/arena/[sessionId]/finish`. It validates the participant can act, re-runs the completion check server-side, finalizes an open quiz draft, sets the participant to `finished` with reason `completed`, and computes that participant's result without ending or recomputing other participants' rows.

`computeSessionResults(sessionId, { participantId? })` gains an optional filter. Scores and ranks are still computed for every participant in memory, but only the matching row is written when the filter is present. This preserves ranking correctness while avoiding pending result rows for players who have not finished.

The client shows a `Finish Arena` control in each arena: enabled when local progress is complete, with a clear list of remaining work otherwise. The server remains authoritative.

Alternative considered: reuse the existing `EXIT` leave flow. Rejected because leaving is a deterrent/abandon path, while finishing is a normal completion that should compute a result and show completion.

### Result review uses tables sorted by points

The final results section on `/admin/results` becomes a semantic table (one row per result) sorted by `totalScore` descending, then rank, with the existing per-result edit form, details link, recompute, and publish-all controls retained. `/admin/results/[id]` replaces the `<dl>` card with a table and adds a session-results table sorted by points with the current result highlighted.

Alternative considered: keep the existing CSS grid. Rejected because the owner explicitly asked for a table.

### Exports are admin-only CSV routes

Add `lib/csv.ts` with `toCsv(headers, rows)` that quotes fields containing comma, quote, newline, and returns a CRLF-free string with a trailing newline. No dependency is added.

- `GET /api/admin/registrations/export?eventId=` returns player name, roll number, email, event, status, registered date.
- `GET /api/admin/results/export?sessionId=` returns rank, player, roll number, event, session, score, time, status, publication state, remarks.

Both require `requireAdmin()`, return `text/csv` with `Content-Disposition: attachment`, and are linked from the admin pages. Exports use the same filters shown on the page.

Alternative considered: client-side CSV from the rendered table. Rejected because pagination (registrations) and live data would produce incomplete files.

## Risks / Trade-offs

- [Reseeding replaces arena content] → Precheck that no scored submissions exist and reseed once; never reseed after scored sessions.
- [Players can finish without attempting everything] → The finish endpoint re-validates completion and returns the missing items; the client control is convenience only.
- [Per-player finish leaves other result rows untouched] → Ranking is computed from all participants in memory, so the finishing player's rank is correct.
- [Round selection differs from existing sessions] → Selection is deterministic per session id; existing ended sessions are not reopened.
- [Only JavaScript starter/faulty snippets exist] → Other languages stay available but start empty; this is documented in the change.
- [CSV injection through player names] → Fields are quoted; values beginning with `=`, `+`, `-`, `@` are prefixed with an apostrophe to prevent spreadsheet formula execution.
- [Browser smoke is manual] → Automated tests cover helpers, source contracts, and endpoints; the owner tests the running app.

## Affected areas

- `lib/arena-rounds.ts`, `lib/arena-completion.ts`, `lib/csv.ts`, `lib/results.ts`
- `app/api/arena/[sessionId]/finish/route.ts`, arena challenge/quiz/typing/API routes
- `app/api/admin/registrations/export/route.ts`, `app/api/admin/results/export/route.ts`
- `components/finish-arena.tsx`, `components/arena-client.tsx`, `components/quiz-client.tsx`, `components/typing-client.tsx`, `components/session-guard.tsx`
- `app/arena/[sessionId]/page.tsx`, `app/quiz/[sessionId]/page.tsx`, `app/typing/[sessionId]/page.tsx`
- `app/admin/results/page.tsx`, `app/admin/results/[id]/page.tsx`, `app/admin/registrations/page.tsx`
- `prisma/arena-content/*.json`, `prisma/seed.ts`
- `tests/arena-rounds.test.ts`, `tests/arena-finish.test.ts`, `tests/csv-export.test.ts`, existing arena/result tests
