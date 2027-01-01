# Public casual matchmaking

Two participants can find one another without sharing an invitation. The pilot pool consists of signed-in, allowlisted accounts. Matchmaking is closed by default. There are no rankings, bots, paid rewards, direct messages, public race histories or published submissions.

## Try it locally

Run `npm ci` with the repository's Node version and then `npm run race:demo`. Open [Public race](http://127.0.0.1:4186/challenges.html#course/race/public) in two fresh tabs or separate browser profiles. Avoid duplicating tabs because that can copy the synthetic identity. Each tab is controlled by a person. The demo uses an in-memory PGlite database and no hosted racing credentials.

Choose the same track, experience band and timer in both tabs. Search and confirm in each. Try another participant with a different setting, then cancel and retry. A player can leave for solo practice or create a [private room](private-races.md) from the waiting screen.

## How it works

- The two self-selected experience bands map to easy and medium problems. Choose 3ème SI, 4ème SI or Faculté and 10 or 20 minutes. The oldest compatible partner is offered first. The service never relaxes those filters. Players see elapsed time without a predicted wait or details about other searches.
- Each account has one public search or active match. The queue checks in every three seconds. A search expires after three minutes, with time to finish an outstanding offer. Unresponsive searches expire after 18 seconds. The page can be reloaded to reconnect. Both players confirm the same 25-second offer before the server creates the room. Cancellation or a missed offer releases a responsive partner without discarding their original place.
- The server locks a two-seat room and starts a six-second countdown. There is no host or invitation. Alias selection is independent of the puzzle. Both seats receive the same versioned task, sample and limits. The bank covers conditions, loops and arrays. For another match the server avoids each player's previous topic when an unexpired public room is available.
- The [private race rules](private-races.md#rules) govern judging and review. Each player has 12 submissions, one at a time, at least three seconds apart. Sample and custom runs stay local. First correct server receipt wins, with shared first place up to and including 250 ms. Players finish independently. The reviewed solution and personal X-Ray replay open after closure. Another match requires a new search.
- A confirmed block immediately hides reactions in both directions and excludes the pair from future public matches. Only the blocker sees the block flag. Reporting is separate and can be done before or after blocking. A report contains a preset category and participant, room, round and time identifiers. Duplicate reports by the same player against the same seat in that round are folded into one.

## Operator runbook

The project maintainer owns the local rehearsal. Assign a named, available moderator before admitting real accounts. Complete the [private pilot checks](private-races.md#deployment-gate), including backup restoration, monitoring notifications and device tests. Use synthetic accounts on staging first.

With access closed, apply `202612250001_private_races.sql`, `202612300001_public_races.sql` and `202701010001_pilot_hardening.sql` from `supabase/migrations` once in order. The last migration pauses admissions, installs Auth deletion triggers and reconciles missing accounts. Verify `select public.algo_race_step(null, '{"op":"health"}');` as the service role returns schema 1 and accepting false. Review the [monitor mode](RELEASE.md#monitoring-and-rollback) before any change. Run `supabase/verify-account-safety.sql` as the database owner. Retain the private server configuration and pilot allowlist. The additional flags are server `PUBLIC_RACES=enabled` and build-time `VITE_PUBLIC_RACES=enabled`. The latter controls navigation only. The operational gate below controls actual pairing. The browser and the API service role have no direct grants on the gate, moderation functions or underlying tables.

Run the following as the database operator in a restricted administrative session. For a synthetic staging rehearsal use an assigned owner such as the project maintainer.

```sql
select algo_race.set_matchmaking(true, 'Project maintainer');
select enabled, moderator from algo_race.gate;
```

**Stop new matches immediately** with the following command. No build or redeployment is needed. The transaction serializes with admission, clears searches and unconfirmed offers, and keeps committed matches and private rooms running. A queued client sees the pause on its next poll. For an incident affecting all racing, also use the service shutdown procedure in the private guide.

```sql
select algo_race.set_matchmaking(false);
select enabled, moderator from algo_race.gate;
select count(*) from algo_race.queue where room is null;
```

The moderator reviews unresolved reports during sessions. Pause admission if the moderator becomes unavailable or reports cannot be handled. Keep internal identifiers out of messages and public logs. Use the following restricted query to group reports. Review the evidence before acting. A report alone does not trigger a suspension.

```sql
select code, round_no, reported, reason, count(*) as reports,
       to_timestamp(min(created)/1000.0) as first_report
from algo_race.reports
where reviewed is null
group by code, round_no, reported, reason
order by first_report;
```

Use a bound operator query with the room code, round number, subject UUID and either `dismiss` or `suspend24h`. It resolves all open reports for that subject in the round. A suspension removes any pending search, stops new public matching and disables reactions for 24 hours. A committed round can still finish.

```sql
select algo_race.review_report($1, $2, $3, $4);
```

For an appeal, the operator can remove the relevant suspension with a bound `delete from algo_race.suspensions where player=$1`. Lift a block only at the request of the blocking account by deleting that account's directed row. Verify the account before these actions. The opposite block, if present, remains effective.

## Capacity and privacy checks

| Limit                                                     | Pilot value                                       |
| --------------------------------------------------------- | ------------------------------------------------- |
| Concurrent public pairs, including outstanding offers     | 3                                                 |
| Public starts per rolling hour, including reserved slots  | 24                                                |
| Waiting or confirming accounts                            | 24                                                |
| Search attempts and queue commands per account per minute | 5 and 50, plus one cancellation opportunity       |
| Judge work per match                                      | At most 24 submitted programs across both players |
| Worker watchdog                                           | 4 seconds per submitted program                   |

The 24 starts in a rolling hour can generate at most 576 judgments across their lifetimes, or 2,304 worker seconds at the watchdog limit. This is a work bound for those starts. It excludes private rooms, network requests, authentication, database time and platform overhead. A full waiting queue polls about eight times a second, with up to four additional room polls per second for six active players. Public result pages stop polling. The demo tests simultaneous HTTP requests against a serialized local database. Measure deployed concurrency, latency and billing on staging, set provider budgets and rate limits, and use the pause control if they are approached. Do not infer production throughput or a currency ceiling from the local timings.

Queue tickets and offers stay scoped to the calling account. The API exposes no browsing or history endpoint. Room code knowledge grants no membership. Only the server receives a submitted source for judging. Drafts and practice copies stay in local profile storage outside portable sync. No names, emails, access tokens or peer code are stored in match results.

Schedule `select algo_race.prune();` under the database owner, including during a pause. New admissions also invoke cleanup. Rooms, seats and receipts expire 90 minutes after the countdown begins. Traffic counters are short-lived. Reports are retained for up to 30 days plus cleanup lag. Blocks persist until removed or either account is erased. Erasure also removes reports involving that account immediately. Review the [deletion and restore procedure](ACCOUNT-ROLLOUT.md#multiplayer-erasure-and-restore).

## Verification

Run `npm run build`, `npm test -- --maxWorkers=3`, `npm run test:safety` and `npm run test:race`. The release workflow includes these tests. They cover mismatched settings, stale offers and tickets, missed confirmations, abuse limits, isolation, direct permission denials, review and suspension, mutual blocking, capacity, shutdown, the private fallback, and desktop English and mobile French journeys.
