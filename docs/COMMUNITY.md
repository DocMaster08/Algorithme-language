# Community challenges

## Enable publication

1. Finish [account setup](SUPABASE.md). If you're using Supabase SQL Editor, run [the community migration](../supabase/migrations/202612220001_community.sql) once after the Phase 5 migration. Skip this step if a migration runner already applied both. Existing sync records, attempts and catalog scores stay in place. No new environment variables are needed.
2. Sign in to the app once using the account that will moderate challenges. In the project's **SQL Editor**, replace the example email and run the query below. Check that it returns the intended account ID. If it returns no rows, check the address, confirmation status and existing moderator membership.
3. Refresh **Profile**. Moderators have **Review queue** and **Reports** links under **Publication requests**. These links also appear in **Challenges → Explore**.

```sql
insert into algo_private.moderators(account)
select id from auth.users
where lower(email) = lower('you@example.com')
  and email_confirmed_at is not null
on conflict do nothing
returning account;
```

Only grant access to people you trust to read unpublished proposals, view private reports and make publishing decisions. Moderators can review their own submissions, so one person can run the library. To revoke access, replace the UUID below with the account ID from **Authentication → Users**. Authorization is checked on every request.

```sql
delete from algo_private.moderators
where account = '00000000-0000-0000-0000-000000000000'
returning account;
```

## Share an exercise

Sign in and open **Challenges → My exercises → Propose**. The preview shows a copy of one exercise. Check both languages, its reference solution, expected results, required methods and any generated cases. Use **Edit copy** to make the problem self-contained or remove sensitive information. A connected question must explain any prerequisites and run independently. Confirm that you have permission to share it, then choose **Send for review**.

Only the challenge definition is submitted. Its ID is replaced. The publication workflow excludes the source paste, other questions, learner drafts, attempts and account details. Anything inside the definition itself, including the solution and test data, can become public. Reviewers see the submission before publication. No imported or AI-generated exercise is shared automatically.

**My requests** shows the status and feedback. Withdraw a pending request or unpublish your own contribution at any time. Revising a returned proposal creates a new request. Published copies are independent of the private exercise. Editing or deleting the private copy leaves the public copy in place.

Anyone can browse and solve approved programs and routines in **Challenges → Explore**. Choose **All**, **Official** or **Community**, then filter by track, chapter, difficulty and progress or search in English or French. Community progress uses separate challenge IDs and the existing guest and account storage. Removal stops new access through the app. It does not erase saved learner work or recall copies already downloaded.

## Review and reports

- Open **Review queue → Review**. The browser runs the reference solution and method checks in the challenge worker again. Review the expected outputs, translations, chapter, rights, privacy and any similar challenges. Approve, request changes or reject. Corrections and rejections require a reason that the author can see.
- A proposal needs two distinct explicit examples, at least three distinct tested inputs overall, and a title, prompt and explanation in both languages. Postgres checks structure, size, counts, permissions and duplicate keys. The worker handles compilation and execution in the submission and review screens. A crafted API request could skip the initial browser checks, so review every submission in the app.
- The database blocks matching normalized prompts in either language or identical solutions in the same track across the built-in catalog, pending requests and public challenges. The review screen also compares word sets in each language. A Sørensen–Dice score of 65% or more flags a possible match. Similar wording alone never rejects a question. Learners cannot browse other people's pending requests.
- Signed-in learners can **Report an issue** on a built-in or community challenge. **Reports** lets moderators open the problem and resolve a report. Correct built-in definitions in the repository. Use **Manage** on a public community challenge to unpublish it with a reason. Removal closes open reports for that challenge.
- Accounts can submit up to 10 proposals and 20 reports per rolling 24 hours, with one open report per account per challenge.

## Maintenance

Run `npm test` to exercise the real migrations in a temporary PostgreSQL database with test identities. When changing the built-in catalog, run `node --import tsx scripts/catalog-keys.ts` and put the emitted upsert in a new migration. Remove retired IDs explicitly. Keep the catalog registration test in sync with the new migration. Never edit a migration that has already run on a shared project.
