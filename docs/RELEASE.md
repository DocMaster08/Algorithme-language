# Release and pilot checklist

Record the candidate and previous production SHAs, dates, environment, checks, rollback decision and support owner in a private release record. Keep names, email addresses, student programs, answers, prompts, credentials and callback URLs out of reports and CI artifacts.

## Reproduce the release checks

Use a clean checkout, the Node version in `.nvmrc` and no live service credentials. The browser tests use Chrome by default. CI installs the Chromium build from the locked Playwright version and sets `BROWSER_CHANNEL=chromium`.

```sh
npm ci
npm audit --audit-level=high
npm outdated --workspaces --include-workspace-root
npm run format:check
npm run build
npm run test:cli
npm test -- --maxWorkers=3
npm run test:preservation
npm run test:experience
npm run test:safety
npm run test:journeys
```

Available updates are advisory. Review them separately from audit findings. Check the [CLI examples](../examples/README.md) and [student journeys](learning-paths.md#student-journeys). Pull requests targeting main also build the base commit and run the rollback test. Require a successful Release checks job and a working deployment preview before merging.

## Recovery rehearsal

- The safety suite signs in with synthetic identities, sends sync requests through the browser client and runs the real database functions in local PostgreSQL via PGlite. A second browser context starts with empty storage and checks the restored Practice answer and credit. A backup is restored to a separate database. The suite checks the saved revision and attempt, permissions, cross-account denial and independent writes. This uses a simulated authentication service.
- For an actual classroom service, follow [account rollout](ACCOUNT-ROLLOUT.md). Record backup retention, restore timestamp and access controls. Restore an approved backup in an isolated project with external delivery and provider keys disabled. Check erasure requests against later deletions and reapply them before any promotion. Verify guest, student and moderator boundaries, usage counts and a representative attempt. Never restore over a live project as a test.
- Build the previous trusted SHA and the candidate in separate clean directories. Set `PREVIOUS_DIST` to the absolute path of the previous build's `apps/web/dist`. From the candidate directory run `npm run test:rollback`. The test switches the files served at one origin, edits a saved Practice draft on the previous build and checks it again after returning to the candidate. It leaves public traffic and the database alone.

## Monitoring and rollback

Run `npm run monitor` after deployment. The Production smoke check workflow also runs on successful Production deployment events or manual dispatch. It checks the public pages, their script entry points, framing policy and the assistant availability response. It makes no inference requests. Output is limited to route and outcome. Verify delivery of a failed-check notification to the assigned operator before relying on it.

Review deployment errors and aggregate `hosted_exercise` 429, 503 and 504 counts during the pilot. A 429 can signal an expected limit. Check the daily counter before increasing capacity. Investigate persistent 503 or 504 responses and suspend hosted generation if necessary. Never request a student's code or session token for monitoring.

1. Stop the pilot on lost work, cross-profile visibility, broken sign-in, repeated save failures or a failed deployment check. Preserve local edits, offer file export and record the affected version and operation.
2. For a web regression, return the production alias to the recorded known-good deployment. Keep the account safety migration and quota controls. For suspected data damage, stop writes and reconcile newer work separately before any database restore.
3. Repeat the public checks and the failed journey on synthetic data. Confirm saved credit and a second-device login before resuming. Record the result and who authorized reopening.

## Supervised pilot

The project maintainer owns pilot support, decides whether to roll back and authorizes reopening. Share the agreed support channel with participants before the first session.

Before invitations, confirm a support contact, rollback authority, approved devices, the school’s privacy arrangements and a time to review feedback. Start with a small group using guest mode on individual devices and keep exports. Enable accounts only after the live backup and staging restore checks, email and enabled OAuth flows, moderation and physical second-device sync pass. Keep hosted generation off for the pilot unless limits, provider settings and consent have been verified.

Ask each participant to complete a lesson, repair a Practice exercise, inspect a failed challenge in X-Ray, resubmit, and reopen saved work. Include both editions and languages. Repeat the [assistive technology and phone checks](learning-paths.md#student-journeys). Record only the track, browser family, step, expected and actual behavior, severity and recovery result. Review unresolved issues before deciding on a wider rollout.
