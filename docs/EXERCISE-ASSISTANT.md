# Turn an exercise into local challenges

Open **Challenges → Paste exercise** and choose **V1 · 3ème SI**, **V1 · Bac SI** or **V2 · Faculté**. The current Challenges tab selects the initial level. Include the shared types, constraints and examples at the top. Start each numbered question on a new line.

```text
Soit un entier n compris entre 0 et 30.
1. Écrire une fonction Double(n) qui retourne le double de n.
2. Écrire un algorithme qui lit n et affiche la somme de 1 à n avec une boucle.
```

Review each proposed task against **Review original exercise**. Use **Solve** to open a checked question or **Retry question** to repair one failure. **Edit exercise** lets you clarify missing constraints or split a long worksheet. Repeating the whole generation creates a separate set. **My exercises** shows each saved set and your progress. Use the numbered links above a question to switch between checked questions on the same sheet. Missing numbers mean a question was not saved.

## Revisit a saved exercise

Open **Challenges → My exercises**. For guest work use the same site and browser. Search either language or filter by level, progress, programs, routines or possible duplicates. **Continue** reopens the last exercise you worked on. If you finished it, the shortcut prioritizes unfinished questions from the same set. Each set has its own completion count.

For sheets saved since the library update, a repeated paste at the same level offers a link to the latest saved set before you generate again. The browser stores a fingerprint of the paste and a local exercise ID for this shortcut. Older sets remain available in the library.

Matching uses the same study level and either a matching English or French statement (ignoring accents, case and extra spaces) or the same reference code. It can miss paraphrases and flag different problems with similar wording. Follow a match to compare the exercises. Each copy retains its own draft, solution views and completion.

The download button saves a JSON definition including the reference answer, explanation and tests. To use it on a second device, choose **My exercises → Import JSON → Open file → Check and open**. Individual downloads omit learner code and scores. Clearing site data removes local history. No exercise is published by this workflow.

## Connected collections

1. Choose **Try a connected example** under **My exercises**. Write the two functions and check each one. In the final program, call both functions directly. Their last passing versions are already available to the compiler. Use the expandable routine names to check signatures and code.
2. To build your own collection, choose **New collection** or **Organize**. Give it a name and add up to 100 questions from one study level. Use the arrows to put prerequisites first. Under a question, tick the earlier functions or procedures that must contribute to its results. **Edit links** lets you change this later. Removing a question or ungrouping a collection keeps its exercises, drafts and attempts.
3. A generated sheet can link automatically when all questions validate and the reference tests show an earlier routine name contributing to a later result. Check these links, especially if two exercises use the same name for different operations. Each reference remains self-contained. Write only the missing part of your own answer. A failed edit leaves the last passing routine available. Passing a changed implementation requires rechecking dependent answers.
4. Open **Attempt history** to review completed runs and checks. Restoring an attempt replaces the current draft, including input and V1 declaration tables. It keeps the other attempts. A restored draft uses the current linked versions on its next run.
5. Choose **Export with history** to back up the collection, tests, references, drafts, results and attempts. Treat that file as personal data. **Import collection** checks the definitions and reruns linked passing submissions in the browser worker. It creates a new copy with fresh IDs. The limit is 10 MB per collection.

### Recover an unfinished generation

When you submit an exercise, IndexedDB keeps a local checkpoint of the paste and latest available reply. **Resume generation** reopens the text and a saved reply for manual review. You can correct the JSON and select **Check reply**, or explicitly choose a provider to try again. Keep previously checked questions in their original order to reuse their saved IDs. No request containing exercise data is sent simply by reopening a checkpoint. Completing the set or choosing **Discard** removes that checkpoint. A changed statement starts a new set. Discard the prior checkpoint separately if you no longer need it.

Guest work belongs to the current browser profile and site. The first visit copies earlier local exercises and drafts into IndexedDB without replacing newer entries. If IndexedDB is unavailable, keep the tab open and use the [save and recovery controls](learning-paths.md#saving-and-recovering-work). [Optional Supabase accounts](SUPABASE.md) sync checked exercises and progress. Recovery checkpoints stay on the device.

## Choose an assistant

| Option                       | Setup                                            | What leaves the browser                                                                                                                  |
| ---------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Groq with GPT-OSS 120B       | Site operator adds a free-tier server credential | The exercise and study level go to the app server and Groq on Generate. A retry includes that question’s failed proposal and diagnostic. |
| Gemini 3.8 Flash             | Private development with a server credential     | The exercise, level and retry context go through the dev server to Google.                                                               |
| Ollama with Qwen2.5 Coder 7B | Run the model on the machine with the browser    | The browser contacts Ollama on localhost. The exercise stays on the machine.                                                             |
| Copy to another AI           | No configuration                                 | You decide where to paste the generated prompt. The app reads the reply you paste back.                                                  |

Remove personal information and material you cannot share before using an external service. The app never sends learner drafts, local history or grading attempts to the assistant. No provider is contacted during grading. The browser checks whether the site offers Groq with a same-origin GET containing no exercise text. An unavailable assistant never triggers automatic submission to another provider.

### Hosted generation

1. Use a dedicated [Groq Console API key](https://console.groq.com/keys) on a **Free** organization. Review [current rate limits](https://console.groq.com/docs/rate-limits), [data controls](https://console.groq.com/docs/your-data) and [service terms](https://console.groq.com/docs/legal/services-agreement), including obligations for student users, before enabling a public deployment. The app cannot determine your billing plan. A paid account may incur charges.
2. In Vercel, add a sensitive environment variable named `GROQ_API_KEY` for the intended environments, then redeploy. Both supported Vercel root directories use the same handler. For local development, put `GROQ_API_KEY=your_key` in the ignored file `apps/web/.env.local` and restart `npm run playground`. Keep secrets out of browser code and variables prefixed with `VITE_`.
3. Open `/api/exercises` on the app origin. An enabled server returns `available: true`. It requires Supabase and returns `requiresAccount: true`. This indicates that a credential is present. Run **Try an example → Generate challenges** to verify authorization and quota.

The API accepts a constrained exercise request. It fixes the provider URL, model and [structured output](https://console.groq.com/docs/structured-outputs) format. Requests have a 45-second provider timeout, a 6,000-token completion budget and a required [account queue](SUPABASE.md) with 20 starts per user and 200 per project per UTC day. The server denies hosted requests if the queue is unavailable. These controls help limit accidental bursts. For a public deployment, configure a deployment-wide rate limit or access restrictions on `POST /api/exercises` as well. The endpoint shares the operator’s provider quota. Serving only the built static files leaves hosted generation disabled.

### Local generation

Install [Ollama](https://ollama.com/download) and run `ollama pull qwen2.5-coder:7b` once. The model is about 4.7 GB. Start Ollama if needed, open the playground on localhost and select **Ollama**. Generation can take several minutes on a CPU. You can stop it at any time. The local request times out after ten minutes. The browser calls `http://localhost:11434/api/chat` using a constrained response format. Allow local network access if your browser asks. For a deployed site, allow only its exact trusted origin in [OLLAMA_ORIGINS](https://docs.ollama.com/faq#how-can-i-allow-additional-web-origins-to-access-ollama). Keep the Ollama server bound to loopback. If the browser blocks local access, run the web app locally or use the copy option.

### Copy and paste

With no configured server key, the dialog defaults to **Copy to another AI**. Select **Copy prompt**, send the prompt in a free chat you choose and paste the entire JSON response into the reply box. Choose **Check reply**. If the assistant truncates the reply, use fewer questions. The same interpreter checks apply. Use **Edit exercise** to paste a corrected response.

### Try a doubly linked list without an AI call

In **Paste exercise**, choose **V2 · Faculté** and **Copy to another AI**, then **Try an example** and **Check reply**. This loads a [tested two-question reply](../examples/assistant/doubly-linked-lists.json). Each exercise has eight checks. The first removes the first matching value from a sorted list. The second removes each original predecessor of a match, so deleting the predecessors of 4 in `[1,4,4,2]` leaves `[4,2]`.

For your own exercise, copy a fresh prompt after entering the questions. A list argument is a head pointer. Write `Supprimer([1,3,5], 3)` as the call. Give its final value as `{"name":"L","path":"","value":"[1,5]"}` in `changes`. The runner creates the links from the values and checks that each previous pointer is correct after the call. Empty lists can be written as `nil` or `[]`. For multi-field nodes, supply records such as `[{id:1,prix:4},{id:2,prix:0}]` without the links.

The same complete literal format works for structured function answers and changes to arrays, matrices, records and pointer targets. For a file parameter, set the change path to `file:read`, `file:write`, `file:append` or `file:closed` for its starting mode. The parameter name is its virtual path. Pass initial contents in the call and put all final contents in the change value, including unchanged inputs. Text files use text and typed files use vectors.

## Automatic repair

Hosted generation requires a classroom permission and privacy confirmation for each edited exercise. Groq and Gemini use a single request by default. Check **Automatically send failed AI drafts and validation feedback** before generating to opt in to repairs. Ollama and pasted replies keep their existing behavior.

The app checks every question first and saves each passing challenge immediately. It then sends the failed AI draft, relevant exercise block, shared context and latest diagnostic back to the selected model. A compiler error requests only corrected code, preserving the tests. Invalid local variable changes in program tests request only corrected examples. Other validation failures can lead to revised code and tests. Each revision must pass the same local compiler, reference tests and required method checks.

There are at most two automatic attempts per question and four per sheet. Each uses provider quota. The app gives other failures a turn before a second attempt. A repeated draft or an invalid repair ends that question’s loop. A provider error such as a quota limit stops further automatic requests for the sheet. **Stop** cancels active work and leaves saved questions intact.

Clarification requests need an edit. For **Needs review**, inspect the proposed solution and diagnostic. **Retry question** makes one additional request for that question. Passing checks cannot guarantee that the AI interpreted the exercise correctly.

## Inspect and replay a request

1. Paste the exercise with its actual question. Select the study level and assistant. Expand **Inspect AI request and reply** before generating. Choose **System prompt**, **Exercise message** or **Full request JSON**. The last option includes the model, messages, generation settings and response schema. Credentials stay on the server.
2. Generate once. Choose **Reply · includes solutions** to see the JSON sent to validation, including failed drafts. The server removes the provider envelope. The viewer formats the JSON for reading. For a rejected draft, **View proposed solution** shows numbered lines. A compiler error refers to this generated code.
3. Copy the reply before retrying, editing or closing. Use the request history selector to compare the initial draft and each automatic attempt. The detailed exchange log stays in memory for this run. Unfinished work has a separate recovery checkpoint. A retry can use a smaller schema. To test a corrected full response, choose **Edit exercise → Copy to another AI**, paste the entire `{"questions":[...]}` object and select **Check reply**. An unfinished set reuses its question IDs when the statement and study level stay the same. Automatic repair replies include only the corrected fields and need their original draft.
4. For a direct Groq test with your own free-tier key, copy **Full request JSON** for Groq. In PowerShell, with `GROQ_API_KEY` set for this session, run the following. Edit the JSON before sending to compare prompts. Keep the key out of the clipboard, source code and browser.

```powershell
$body = Get-Clipboard -Raw
$response = Invoke-RestMethod -Method Post `
  -Uri 'https://api.groq.com/openai/v1/chat/completions' `
  -Headers @{ Authorization = "Bearer $env:GROQ_API_KEY" } `
  -ContentType 'application/json; charset=utf-8' `
  -Body ([Text.Encoding]::UTF8.GetBytes($body))
$response.choices[0].message.content
```

To compare other chat tools without an API key, use **Copy to another AI → Copy prompt**. This combines the system prompt, schema and exercise into one message. For a fair comparison use the same sheet and edition, then check both replies with the interpreter.

### Compare Gemini in local development

For private adult developer testing, use a [Google AI Studio API key](https://aistudio.google.com/apikey) on a project with [free-tier access](https://ai.google.dev/gemini-api/docs/pricing). Add `GEMINI_API_KEY=your_key` to the ignored file `apps/web/.env.local`, restart `npm run playground` and select **Gemini 3.8 Flash · Dev**. Each request goes only to the chosen provider. Gemini uses Google's [OpenAI-compatible endpoint](https://ai.google.dev/gemini-api/docs/openai). The app cannot check your billing tier. Google may use free-tier inputs and outputs for product improvement. Use synthetic exercises without personal data.

The Vercel and static preview handlers do not enable Gemini. [Google's terms](https://ai.google.dev/gemini-api/terms) restrict use in services likely to be accessed by minors. Keep development tests private.

## Checks and limitations

- Each request accepts up to 6,000 characters and eight questions. The model also handles unnumbered tasks and subquestions. Explicit numbering lets the app flag missing blocks. Verify completeness for dense or ambiguous statements.
- The selected track controls the edition, available chapters, indexing guidance and editor. The model supplies bilingual prompts and explanations, reference Algorithme code, difficulty, method requirements, and at least three worked examples. A challenge can be a whole program, a function or a procedure. Include all required types and data so each question can stand alone.
- The app owns all IDs and uses the [versioned challenge engine](CHALLENGE-ENGINE.md). Independent integer ranges can add five seeded cases. The assistant can specify printed lines, scalar and structured returns, reference-parameter changes and file contents. Extra named files outside the signature still require a hand-authored JSON challenge.
- A worker compiles each reference in the chosen edition and runs its tests and method checks before saving. A missing, ambiguous or invalid question remains unsaved. Retries requested with **Retry question** focus on the failed question and its shared context. If a program example includes local variable changes, the assistant regenerates only the examples and the app checks them against the original code and method requirements. Other checked work remains intact.
- The supplied solution and tests can agree on the wrong interpretation. AI results are provisional. Checked challenges are grouped by generation in browser storage, separate from the catalog, with their own drafts, solution views and completions. Incomplete sets keep the paste and latest reply locally for recovery. Clearing site data removes these local sets. No automatic publication occurs.
