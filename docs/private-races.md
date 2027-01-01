# Private races · Phase 4

This prototype uses synthetic participants. Public matchmaking and a student pilot are separate releases.

## Try a room

Use the Node version in `.nvmrc`, run `npm ci` at the repository root, then run `npm run race:demo`. Open [Challenges · Private race](http://127.0.0.1:4186/challenges.html#course/race) in a fresh tab. Create a room, copy the invitation and paste it into a second fresh tab or browser profile. Avoid duplicating a tab because browsers can also duplicate its session identity. Choose a different language in each window if desired.

Each tab gets a synthetic seat. Reloading a tab keeps its identity. The demo binds to loopback and uses an in-memory PostgreSQL database via PGlite. Stopping the process discards rooms and reports. The editor keeps local drafts in the browser profile. Use separate temporary browser profiles for a clean rehearsal. The demo needs no Supabase credentials.

## Rules

- Pick 3ème SI, 4ème SI or Faculté, one or more of conditions, loops and arrays, easy or medium difficulty, and 5, 10, 15, 20 or 30 minutes. The default is 10 minutes. Both school tracks use V1 declaration tables. Faculté uses V2 inline declarations.
- Two to six players choose preset aliases, each distinguished by seat number. The lobby lasts 15 minutes. Its host can lock it and remove players. All players must be ready. The host starts a six-second countdown that freezes membership and locks the room.
- Local sample and custom runs are unlimited within the interpreter limits. One submission per player can be pending. Wait at least three seconds between receipts. The server checks correctness and the required programming method. It returns a short verdict. A connection failure allows the browser to retry the same ticket.
- A correct answer wins by server receipt time. All correct receipts within 250 ms of the earliest correct one share first place, including the endpoint. The announcement waits for any pending receipt that could affect first place. Everyone else may continue.
- Closing a tab leaves the clock running. Reopen the invitation with the same identity to resume. Explicitly leaving gives up the seat. Hosting transfers to the next player. Previously accepted receipts still count.
- The round closes when all remaining players have solved it or the deadline passes, after pending verdicts settle. A judge failure or an unresolved receipt after 20 seconds voids the competition. The reference, replay input and expected output become available after closure. Other players' programs stay private.
- Use X-Ray to predict an output and compare your own submission with the reviewed solution. A wrong answer selects a failing case and the first differing output when available. A missing local submission still permits untimed practice. Opt into a rematch to return to a locked lobby once all remaining players agree. Everyone readies up again for a different variant.

## Trust and limits

The browser polls a private HTTP endpoint every 1.5 seconds and checks again at time boundaries. PostgreSQL serializes transitions per room. The clock is sampled after taking the lock. Network latency and polling affect what players see. This is casual play without rankings, prizes or anti-cheat guarantees.

The private schema holds account IDs, aliases, settings, a puzzle bank version and seed, timestamps, ticket IDs, verdict categories and replay indices. The room response omits account IDs, the seed, private tests and other players’ receipts. The service receives the submitted program for judging. It sends no source or draft to the database. Local drafts are outside portable sync. The browser bundle contains no problem generator or reference programs for this mode. The repository is public, so bank contents are inspectable by someone reading source.

A receipt commits before the interpreter starts. The server runs the bundled interpreter in a fresh worker thread with an empty environment, a 64 MiB old-generation heap limit and a four-second watchdog. The program is data. Each case has an output limit of 4,096 characters. The API limits requests to 32,000 bytes, source to 12,000 characters and declaration rows to 60. A worker thread shares the host process. Review process isolation and deployment resource ceilings before any wider rollout.

The database allows 150 commands and six creations per account per minute. Active rooms expire after 90 minutes from countdown. Cleanup runs on creation, deleting expired rooms and their seats and receipts, old rate counters and reports older than 30 days. Without new rooms, physical cleanup is deferred. Schedule owner cleanup even during a pause and verify [account erasure](ACCOUNT-ROLLOUT.md#multiplayer-erasure-and-restore) before real use. Reports contain a category, room, round, reporter, subject and timestamp. No free-text chat or automatic distribution of solutions is supported.

## Deployment gate

Leave the hosted endpoint disabled during Phase 4. GET `/api/races` should return `{"available":false,"synthetic":false}` and a POST should receive 503. The loopback demo is the only synthetic backend. The hosted handler verifies the bearer token against Supabase Auth and requires an authenticated, non-anonymous, allowlisted user.

Before a real participant pilot, finish live authentication, backup and restore, monitoring notifications, accessibility and device checks. Rehearse the migration, gate, report workflow, rollback and worker resource limits on staging with test accounts. Assign moderation and privacy responsibilities. Test latency, concurrency, cost and abuse controls on the actual deployment. Never use real students for these checks.

1. Apply the private, public and pilot hardening migrations in [order](public-races.md) on an isolated target, even for a private pilot. Leave the public flags off and verify that the database gate remains closed. Only `service_role` receives access to the RPC. Check grants and negative cases for anonymous and authenticated roles.
2. Configure the existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Keep the legacy service-role JWT in server-only `RACE_SERVICE_ROLE_KEY`. Never expose it under a Vite prefix. Set `RACE_PILOT_IDS` to a comma-separated list of approved test account UUIDs. Keep the server and database on the same puzzle bank version throughout a room's lifetime.
3. Set server `PRIVATE_RACES=enabled` and build-time `VITE_PRIVATE_RACES=enabled` only for the intended deployment. Verify access with invited, uninvited and signed-out sessions. To stop service, remove the server flag and redeploy. Remove the client flag to hide the navigation link. Keep the database intact for review.

## Verification

Run `npm run build`, `npm test -- --maxWorkers=3` and `npm run test:race`. The browser test also runs inside `npm run test:journeys`. It uses installed Chrome by default or the browser selected by `BROWSER_CHANNEL`. The database tests use a controlled clock to exercise the exact tie threshold, receipt retries, reversed verdict order, pending answers at expiry and abandoned judging. The browser test uses English desktop and French narrow mobile contexts and a six-seat V2 submission burst. Neither test contacts a live Supabase project.
