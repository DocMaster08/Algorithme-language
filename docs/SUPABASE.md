# Accounts and cloud sync

Supabase is optional. With both settings absent, guest mode and the existing hosted assistant work as before. Enabling accounts adds **Sign in** to Learn, Practice and Challenges. The Playground links to the same panel in a separate tab so your open code stays in place.

## Configure Supabase

1. Create a [Supabase project](https://supabase.com/dashboard/projects). Open **SQL Editor → New query**. Paste and run [the migration](../supabase/migrations/202612210001_phase5.sql) once. Alternatively apply it with `supabase db push` on a linked project. Use only one of those methods.
2. In **Authentication → Providers** (also called **Sign In / Providers**), enable **Email**. Keep email confirmation enabled. Allow new users to sign up for self-service registration. For an invite-only beta, disable new signups and create or invite the testers in **Authentication → Users**.
3. In **Authentication → Email Templates**, edit **Magic Link** and **Confirm signup**. Put the following in each email body so existing and first-time users get the code the app expects.

   ```html
   <h2>Algorithme</h2>
   <p>Your sign-in code / Ton code de connexion</p>
   <p><strong>{{ .Token }}</strong></p>
   <p>Enter this code in Algorithme. Saisis ce code dans Algorithme.</p>
   ```

   The app accepts 6–10 digits. Keep Supabase's OTP expiration and rate limits enabled. The app verifies the code in place. No OAuth callback route is required. Set **Authentication → URL Configuration → Site URL** to the production site for other auth messages.

4. For the first test, use an email belonging to your Supabase project team. The default email service has tight limits and restricts recipients. Configure **Authentication → SMTP Settings** with a verified sender before inviting other learners. See [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp).
5. Copy **Project URL** and **Publishable key** from **Connect** or **Project Settings → API Keys**. Use the `sb_publishable_…` key. The browser and server use only public connection settings. Keep all secret, service role and database credentials out of Vite, Git and browser code.

## Configure the app

In **Vercel → Project → Settings → Environment Variables**, set both variables for Production and redeploy the latest commit. Use an isolated Supabase project if you enable Preview. Vite embeds these settings at build time. Changing them requires a new deployment. The same values must also be available to the Vercel function.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

For development put those lines in `apps/web/.env.local` and run `npm ci --include=dev` and `npm run playground` from the repository root. Restart Vite after changes. The hosted assistant still uses `GROQ_API_KEY` only on the server. No provider key is needed for accounts, sync, manual replies or Ollama.

## Move existing work

1. On the **original site, browser and profile**, open **Challenges → My exercises**. For an extra backup use **Export with history** on important collections. Keep site data intact.
2. Choose **Sign in**. On narrow screens use the person icon. Enter your email, select **Send a code**, then enter the emailed code. The account initially shows only its own work.
3. In **Account**, select **Copy guest work** on a device that holds your own work. This copies local data into the signed-in account and preserves the guest originals. Shared computers can contain someone else's guest exercises, so this action is always explicit.
4. Sign in with the same email in another browser. Open **Learn**, **Practice** and **My exercises**. Check a project draft, a linked question and its attempt history. Use **Sync now** to refresh an already open page.
5. Sign out to return to the original guest workspace. The browser keeps a separate offline cache for each account. On public computers use a private window and close it after syncing and signing out. Anyone with access to the browser profile could inspect its local storage.

## What syncs

- All three Learn tracks, chapter projects, Practice drafts and reviews, the two-cell puzzle, catalog challenges and routine submissions.
- Personal exercise definitions, saved inputs, declarations, solutions viewed, linked collections, accepted versions, attempt history, resume markers and duplicate fingerprints.
- Language, edition and navigation preferences stay on the device. Unsaved Playground files and unfinished generation checkpoints, including pasted text and pending AI replies, stay out of cloud sync. Checked exercise definitions can include material from the original question.

The account database uses IndexedDB. Changes are saved locally first and uploaded after a short pause. Opening a page or choosing **Sync now** pulls newer changes. An interrupted upload retries on the next visit or sync. Avoid clearing site data before syncing. If the browser blocks IndexedDB, enable site storage before using accounts.

The server compares account revisions before accepting a batch. A stale device must pull and merge before writing. Each Learn step and Practice problem merges independently. Concurrent edits to the same draft keep the syncing device's version active, and **Download alternate versions** in Account offers the other version as a JSON backup for manual recovery. This file can contain personal code. A collection removal propagates through a deletion marker. Independent imports with colliding exercise IDs get separate IDs. A single upload batch is limited to 16 MiB. This is a beta for small personal libraries.

## Privacy and usage limits

The migration creates three tables in `algo_private`, enables row-level security and revokes direct access. Keep that schema outside the exposed Data API schemas. Four functions in `public` require an authenticated JWT and use `auth.uid()`. The sync functions also compare the supplied profile with the authenticated identity. The server stores learner data as ordinary private database records accessible to project administrators. Deleting an auth user cascades to that account's cloud data. It cannot remove browser data on other devices.

When configured, hosted assistant calls require a signed-in user. A server-side queue allows one active call and up to three waiting calls per account across server instances. Requests wait up to about eight seconds for a slot, then return a busy response. A crashed request releases its slot after 60 seconds. Interrupted exercises are recoverable locally. No asynchronous worker or separate queue service is required.

**Account** shows hosted calls started today. The default is **20 calls per account per UTC day**, including repairs and failed provider calls. Change the limit in `public.algo_usage()` with a new migration if needed. The queue stores ticket IDs, provider and timestamps. It does not log prompts or answers. Old job records are pruned on later requests after 30 days. Manual replies and Ollama bypass the hosted queue. Provider limits still apply to the project as a whole.

## Troubleshooting

- No **Sign in** button usually means one or both environment variables were missing during the build. Check the Vercel environment and redeploy.
- If you receive a link instead of a code, check both templates for `{{ .Token }}`. For missing emails check Auth logs, spam, SMTP and rate limits.
- If you can sign in but see **Sync unavailable**, check the URL, public key and migration in the same project. Verify the public schema is exposed through the Data API. Do not disable row-level security.
- If a device has newer work, choose **Sync now** before continuing. Sign out and back in with the original email if the session expired. Do not clear site data to troubleshoot unsynced edits.
