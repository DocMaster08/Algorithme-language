# Accounts and cloud sync

Supabase is optional. With both settings absent, guest mode, manual replies and local Ollama remain available. Every page has the same **Profile** link. Enabling accounts adds **Sign in** to the shared header. The Playground keeps program and routine drafts in this browser, separately for guests and each signed-in account. These drafts are not synchronized.

## Configure Supabase

1. Create a [Supabase project](https://supabase.com/dashboard/projects). Open **SQL Editor → New query**. Paste and run [the migration](../supabase/migrations/202612210001_phase5.sql) once. Alternatively apply it with `supabase db push` on a linked project. Use only one of those methods.
2. In **Authentication → Providers** (also called **Sign In / Providers**), enable **Email**. Keep email confirmation enabled. Allow new users to sign up for self-service registration. For an invite-only beta, disable new signups and create or invite the testers in **Authentication → Users**.
3. Open **Authentication → URL Configuration**. Set **Site URL** to the production site root, for example `https://web-eight-iota-37.vercel.app/`. Add that exact root to **Redirect URLs**. For local testing also add `http://localhost:5173/` or the exact origin and port printed by Vite. Use the same hostname when requesting the email and opening the link. Avoid broad production wildcards.
4. Keep the default **Confirm signup** and **Magic Link** templates. Both links work with the built-in sender. Supabase's default email service limits recipients and rate. Test with an email on your Supabase project team. For other learners, set up a verified sender under **Authentication → SMTP Settings**. See [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

   If you already use custom templates with `{{ .Token }}`, learners can choose **I received a code instead** and enter the 6–10 digit code.

5. Copy **Project URL** and **Publishable key** from **Connect** or **Project Settings → API Keys**. Use the `sb_publishable_…` key. Browser clients use only public connection settings. The optional [race service](private-races.md#deployment-gate) needs a separate server-only credential. Keep all secret, service role and database credentials out of Vite, Git and browser code.

Next apply the [community migration](COMMUNITY.md) and [account safety migration](../supabase/migrations/202612240001_account_safety.sql). Complete the [deployment checks](ACCOUNT-ROLLOUT.md) before inviting students.

## Google sign-in

The app offers Google alongside email when Supabase is configured. Both use the same Supabase project, PKCE callback and account storage.

1. In **Supabase → Authentication → Providers → Google**, enable Google and copy the callback URL shown there. With the standard project domain it is `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`.
2. In **Google Cloud → Google Auth Platform → Clients**, open the Web application client. Add the exact Supabase callback under **Authorized redirect URIs**. If the external app is in Testing, add testers under **Audience** as needed.
3. Enter the client ID and secret in the Supabase Google provider and save. Keep the secret in Supabase. No Google credentials are needed in Vite or Vercel.
4. Check **Supabase → Authentication → URL Configuration** as described above. The app requests a return to the site root. The browser restores the original lesson or challenge after exchanging the code. If you cancel Google sign-in, you can retry or use email.

Use the same verified email address as your existing account to let Supabase link identities automatically. A different address generally creates a different account with separate progress and permissions.

## Configure the app

In **Vercel → Project → Settings → Environment Variables**, set both variables for Production and redeploy the latest commit. Use an isolated Supabase project if you enable Preview. Vite embeds these settings at build time. Changing them requires a new deployment. The same values must also be available to the Vercel function.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

For development put those lines in `apps/web/.env.local` and run `npm ci --include=dev` and `npm run playground` from the repository root. Restart Vite after changes. The hosted assistant still uses `GROQ_API_KEY` only on the server. No provider key is needed for accounts, sync, manual replies or Ollama.

## Move existing work

1. On the **original site, browser and profile**, open **Challenges → My exercises**. For an extra backup use **Export with history** on important collections. Keep site data intact.
2. Choose **Sign in**. On narrow screens use the person icon. Choose **Continue with Google** and select your account, or enter your email and select **Send sign-in email**. For email sign-in, open the newest confirmation or sign-in link in the same browser profile on the same device. The app exchanges the one-time code using Supabase PKCE, removes the sign-in parameters and returns you to your previous page. For email sign-in on another device, request a separate email there. The account initially shows only its own work.
3. In **Account**, select **Copy guest work** on a device that holds your own work. This copies local data into the signed-in account and preserves the guest originals. Shared computers can contain someone else's guest exercises, so this action is always explicit.
4. Sign in with the same email in another browser. Open **Learn**, **Practice** and **My exercises**. Check a project draft, a linked question and its attempt history. Use **Sync now** to refresh an already open page.
5. Sign out to return to the original guest workspace. The browser keeps a separate offline cache for each account. On public computers use a private window and close it after syncing and signing out. Anyone with access to the browser profile could inspect its local storage.

## What syncs

- All three Learn tracks, chapter projects, Practice drafts and reviews, the two-cell puzzle, catalog challenges and routine submissions.
- Personal exercise definitions, saved inputs, declarations, solutions viewed, linked collections, accepted versions, attempt history, resume markers and duplicate fingerprints.
- Language, edition and navigation preferences stay on the device. Unsaved Playground files and unfinished generation checkpoints, including pasted text and pending AI replies, stay out of cloud sync. Checked exercise definitions can include material from the original question.

The account database uses IndexedDB. Changes are saved locally first and uploaded after a short pause. Opening a page or choosing **Sync now** pulls newer changes. An interrupted upload retries on the next visit or sync. Avoid clearing site data before syncing. If the browser blocks IndexedDB, enable site storage before using accounts.

The server compares account revisions before accepting a batch. A stale device must pull and merge before writing. Each Learn step and Practice problem merges independently. Concurrent edits to the same draft keep the syncing device's version active, and **Download alternate versions** in Account offers the other version as a JSON backup for manual recovery. This file can contain personal code. A collection removal propagates through a deletion marker. Independent imports with colliding exercise IDs get separate IDs. Uploads normally use 2 MiB batches. Larger records travel individually up to the 16 MiB server limit. Each acknowledged revision is checkpointed locally. If a record exceeds capacity, export it before reducing its size. Reading history and pulling a remote snapshot still require memory proportional to library size.

## Privacy and usage limits

The migrations create private tables in `algo_private`, enables row-level security and revokes direct access. Keep that schema outside the exposed Data API schemas. Public RPCs use caller permissions. Private implementations check ownership or role for restricted operations. The sync functions also compare the supplied profile with the authenticated identity. The server stores learner data as ordinary private database records accessible to project administrators. Deleting an auth user cascades to that account's cloud data. It cannot remove browser data on other devices.

When configured, hosted assistant calls require a signed-in user. A server-side queue allows one active call and up to three waiting calls per account across server instances. Requests wait up to about eight seconds for a slot, then return a busy response. A crashed request releases its slot after 60 seconds. Interrupted exercises are recoverable locally. No asynchronous worker or separate queue service is required.

**Account** shows hosted calls started today. The default is **20 calls per account per UTC day**, including repairs and failed provider calls. The shared daily ceiling is **200 starts per project**. Change limits in `algo_private.algo_usage()` and `algo_private.reserve_call` through a new migration if needed. The queue stores ticket IDs, provider and timestamps. It does not log prompts or answers. Old job records are pruned on later requests after 30 days. Manual replies and Ollama bypass the hosted queue. Provider limits still apply to the project as a whole.

Open **Privacy** on any screen to export local records, confirm a readable backup, remove the current local copy or request account deletion. A failed final sync leaves the sign-out choice open. Use **Sync now** to retry or download your work before leaving.

## Troubleshooting

- No **Sign in** button usually means one or both environment variables were missing during the build. Check the Vercel environment and redeploy.
- For `redirect_uri_mismatch`, check that the Google web client has the exact Supabase callback URL. For a disabled provider error, enable Google in the Supabase project used by the deployment.
- A redirect to `localhost:3000` means the site or allowed redirect URL needs attention. Update both in Supabase, then request a **new** email from your deployed app. Changing these dashboard settings does not require a redeploy.
- For an invalid or expired link, request a fresh email and open only the newest link once. Use the browser profile where you requested it. Embedded mail browsers, earlier emails, and automatic email link scanners can prevent sign-in. For missing emails check Auth logs, spam, recipient restrictions and rate limits.
- If you can sign in but see **Sync unavailable**, check the URL, public key and migration in the same project. Verify the public schema is exposed through the Data API. Do not disable row-level security.
- If a device has newer work, choose **Sync now** before continuing. Sign out and back in with the original email if the session expired. Do not clear site data to troubleshoot unsynced edits.
