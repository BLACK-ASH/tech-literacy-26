## Why

The arenas are still hard to dry-run and do not match the intended competition format: there is no player-level Finish Arena action, Code Rush and Bug Hunt load empty challenges with no starter or faulty code, every arena loads one flat content list, and static content is identical for every session. Admins also need table-based result review and exports for registered players and results.

## What Changes

- Add a player-level **Finish Arena** action that ends only that player's participation, finalizes their quiz if needed, computes their result, and leaves the live session running for everyone else.
- Add starter code to every Code Rush challenge and faulty code to every Bug Hunt challenge, loaded into the editor automatically.
- Present every arena as three rounds with increasing difficulty and points:
  - Code Rush and Bug Hunt: 3 challenges shown per round from a round-specific static pool.
  - Tech Quiz: 15 questions shown per round from a round-specific static pool.
  - Keyboard Ninjas: 1 passage per round from a round-specific pool, with longer passages each round.
- Select each session's round content deterministically from the static fixture pool using the session id, so a session keeps the same questions on reload while different sessions can receive different questions.
- Show result details in a table sorted by points, and add CSV exports for event registrations and session results.

## Capabilities

### New Capabilities
- `arena-rounds`: three-round content selection, starter/faulty code, and player-level finish behavior.
- `admin-exports`: CSV exports for event registrations and session results.

### Modified Capabilities
- `result-review-publication`: result details are table-based and sorted by points.

## Impact

- New helper modules for deterministic round selection, completion readiness, and CSV formatting.
- New `/api/arena/[sessionId]/finish` endpoint and shared Finish Arena component.
- New `/api/admin/registrations/export` and `/api/admin/results/export` CSV endpoints.
- Updated arena clients, arena APIs, fixtures/seed, admin registration/results pages, and focused tests.
- No database schema migration. Round grouping uses existing `order` fields and content JSON.
- The manual test database must be reseeded once to load the expanded static content; no scored sessions exist.
