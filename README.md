# Algorithme

Algorithme is a French-keyword programming language with a command-line runner and a browser playground.

## Run locally

Use Node.js 22.24.0 (see `.nvmrc`). Install dependencies from the repository root with `npm ci`.

```sh
npm run dev -- --run examples/linked-list.algo
npm run playground
```

The CLI accepts exactly one source file and checks it by default. See the [runnable examples and diagnostic fixtures](examples/README.md). Use `--run` to execute it, `--tokens` to inspect its tokens, or `--ast` to inspect its syntax tree. The playground can open a local `.algo` file and takes one input value per line for `lire`.

Choose **V1 · Lycée** for editable TDO and TDNT tables, or **V2 · Faculté** for inline declarations.

Try [private races](docs/private-races.md) and [public casual matchmaking](docs/public-races.md) with synthetic players using `npm run race:demo`.

### Test a routine in the playground

Choose **Routines only** in V1 or V2. Choose **Blank editor** from the examples to start fresh, write one or more functions or procedures, then select the one to call. In V1, put shared types in TDNT and choose the routine for each local TDO row. In V2, place shared declarations before the first routine. Each editor mode keeps its own draft while the page stays open.

- Try **Sum & swap**. Open **Quick call**, enter `Somme([12, 5, 8], 3)`, and choose **Run call** to get `25`. Try `Permuter(4, 9)` to see both reference arguments change. Quick calls accept literal arguments. Quote strings and characters.
- Edit generated values directly or use **Paste**. Paste space-separated values, CSV, a spreadsheet range or a bracketed array. Use one line per matrix row or nested brackets. **Generate…** controls sample size, range and pattern. **Generate all** reuses each field’s settings.
- Check the dropdown beside an integer such as `N`. It can follow an array length or a matrix dimension. Choose **Manual** to test a shorter prefix, or **Item from** to pick an existing value as a search target.
- Use **Extra input for Lire** for reads inside the routine. **Run code** (Ctrl/Cmd + Enter) shows the return value, changes to reference arguments and any printed output.

### Structured inputs and results

Samples are generated locally and reset to your inputs on each run. You can edit a generated example or paste your own values.

- **Records** expose their fields, including nested records and arrays. Try **Student record** with `Bonus({nom: "Nour", note: 15})`. For an array of records or a typed file, wrap the records in brackets.
- **Pointers** can start allocated or `nil`. Try `Incrementer(nil)` in **Allocate a pointer**. Changes through a shared pointer are visible even when the pointer was passed by value.
- **Linked lists** are detected when a node record has one link back to its own type and at least one data field. In **Linked list**, enter `Ajouter([2, 4, 6], 1)` to prepend a node or `Compter([])` for the empty list. For nodes with multiple data fields, supply one record per node, leaving out the link. Inputs are linear. The result viewer stops at cycles and released pointers.
- **Dynamic arrays** use the same one-based allocation as `Allouer(T, N)` in both editions. You can grow, shrink or empty the allocated array. Set the pointer to `nil` to test an unallocated array. Fixed arrays and matrices use their declared lower bounds and initialize only the displayed cells.
- **Files** use a fresh virtual filesystem. Set a file parameter to read, write (starts empty), append or closed. For a closed handle, call `Ouvrir` with the supplied name. **Virtual text files** lets you add named text inputs for routines that open a local file without taking a file parameter. The output includes file contents even after `Fermer`. No local disk access is involved.

Samples allow up to 4,096 values per argument, counting individual record fields. You can enter `nil` for a pointer or use `[]` for an empty list. The editor does not construct arbitrary graphs or shared addresses across separate inputs.

[The edition reference](docs/EDITIONS.md) covers declaration formats, indexing, built-ins and virtual files. The CLI accepts `--school` for Lycée execution with inline declarations.

Choose **Visualize** to step through your own program or routine in [Algo X-Ray](docs/xray.md). Select an executable line number to set a breakpoint. Inspect variables, follow calls and rewind to see how the output changed. Try **X-Ray · Follow the score** to see how the interpreter evaluates expressions, chooses a branch and updates the score each round. For arrays, matrices and records, choose **Swap two cells**, **Matrix diagonal** or **Student records** in the same menu. Open **Structures** to inspect individual values. Try **Copy or Var** and **Recursive sum** with **Calls** open to compare local and shared values, inspect waiting callers and follow each return. In **Structures**, use **Shared address**, **Insert a node**, **Stack · LIFO**, **Queue · FIFO** and **Lost address** to follow pointer links, inspect allocations and diagnose memory mistakes.

Try **Predict** with **X-Ray · Did they swap?** to trace a wrong answer back to the assignment that lost a value. Open **What if?** with **X-Ray · Stalled search** to test a repair in a copy and compare the two runs by step or loop visit.

Trace a lesson example, a Bac correction, a Practice repair or a failed Challenge case in place. **Profile → X-Ray revision** recommends short predictions and related lessons for recurring errors. [See the workflows and keyboard controls](docs/xray.md#trace-your-work-across-the-app).

After a failed run, **Go to error** selects the reported location in the editor. **Tab** inserts four spaces, **Shift+Tab** removes indentation, and **Esc** followed by **Tab** moves focus out of the editor.

### Learning and practice

**Learn** (`learn.html`) offers 3ème SI, 4ème SI and Faculté in English or French. Switch tracks above the chapter list. Each track keeps its own saved place, answers and project drafts.

See [saving and recovering work](docs/learning-paths.md#saving-and-recovering-work) for autosave, conflicting drafts and file export. To run the browser regression tests after `npm run build`, install Chrome and run `npm run test:preservation` and `npm run test:experience`. The second suite checks [navigation, execution and loading budgets](docs/learning-paths.md#navigation-and-execution). Set `BROWSER_CHANNEL=msedge` to use Edge instead.

Use **Keep practising** in a lesson to find a related Practice activity, official challenge or Playground experiment. Experiments keep a separate draft for each lesson. See [learning paths, keyboard controls and accessibility review](docs/learning-paths.md).

**Bac workbook** ([source map](docs/bac-65.md), `learn.html#bac/series`) follows all 65 numbered exercises in the 4ème SI manual. Open it from Learn or Challenges. Each entry links to a lesson and an independent challenge. Opening a solution saves the first draft and starts a different task for credit. Workbook results are separate from lessons, placement, projects and challenges.

Bac and Faculté lessons open with a worked example. Selected examples let you step through real interpreter output, inspect variables and follow nested calls. Predictions and optional coding workshops give feedback without affecting lesson scores. Workshop drafts are saved separately from graded answers. The chapter reading view keeps the examples available without interactive controls.

**V2 · Faculté** ([lesson map](docs/faculte-advanced.md), `learn.html#fac`) has 41 bilingual lessons with 120 checks, 33 optional guided activities, nine editable examples and seven projects. Nine step-by-step diagrams show memory and operator changes. Their full traces appear in chapter reading mode. The opening chapter follows _Cours algo_. Sessions S8 to S11 each form a chapter. S12 covers the last two. The guide and projects use inline V2 declarations regardless of the Playground setting. Each project starts in a blank editor and checks output against several inputs.

| Chapter                       | Try it                                              | Project                                 |
| ----------------------------- | --------------------------------------------------- | --------------------------------------- |
| Declarations through matrices | Update bank balances and trace a bishop’s diagonals | Count marks above the mean              |
| Procedures and functions      | Swap by reference and filter matrix rows            | Compute PGCD and PPCM                   |
| Characters and strings        | Decode letters and repair a label                   | Check a palindrome                      |
| Structures                    | Copy records and multiply complex numbers           | Count salaries in a band                |
| Recursion                     | Trace calls and solve Hanoi in seven moves          | Compute Fibonacci with two initial ones |
| Pointers and lists            | Traverse circular and doubly linked lists           | Measure a list after removing its head  |
| Stacks and queues             | Undo edits and evaluate postfix expressions         | Simulate a printer                      |

**4ème SI · Bac** (`learn.html#bac`) follows the seven parts of Anis Elbahi’s 2022–2023 4ème SI manual, version 2. The 39 bilingual lessons include 85 checks and retain 35 illustrated activities as optional practice. Each chapter has a separate ten-question review. Passing the review validates the lessons and leaves the project to solve. Revealing a solution preserves the original draft and opens a different assignment for credit. Each chapter ends with an empty editor and a project checked against multiple inputs. The checker verifies both output and the method requirements shown above the editor.

| Chapter               | New activities                                                                    | Project                            |
| --------------------- | --------------------------------------------------------------------------------- | ---------------------------------- |
| Applied review        | Reciprocal cubes, Armstrong numbers, diagonals, array fields and record ranking   | Sum both diagonals                 |
| Text and binary files | Text and typed files, perfect numbers, sorting and rewriting records              | Count qualifying marks from a file |
| Sorting               | Bubble, selection, insertion, Shell and counting smaller values                   | Insert a score                     |
| Recursion             | Call stack, recursive sums, powers, Fibonacci and text                            | Recursive digit sum                |
| Recurrences           | Order, Thue–Morse, Pascal, Fibonacci and the golden ratio                         | Compute a Fibonacci term           |
| Arithmetic            | Subtraction, factor files, series, arrangements, divisibility and base conversion | Convert to binary                  |
| Approximation         | Fixed points, constants, area methods and optimization                            | Estimate area with trapezoids      |

**3ème SI** (`learn.html#course`) starts with a ticket price and introduces declarations, expressions, input, output and built-in functions. Chapter 2 explores conditional structures through parity, signs and ordered tests. Chapter 3 covers `Pour`, `Répéter` and `Tant que` with perfect numbers, positive input and removing spaces. Chapter 4 introduces arrays and matrices through two course activities. Total seven daily prices, then work with five products across seven days. Edit the prices and run the loops before writing a program that prints a week in reverse. Chapter 5 introduces functions and procedures through the combinations activity. Chapter 6 covers bubble sort and selection sort. Chapter 7 covers sequential and binary search. Compare the methods side by side on the same values, step through each comparison, and inspect the runnable Lycée programs.

Chapter 8 covers Euclid’s algorithm, common multiples, primes, factorials and prime factorization. Chapter 9 follows the four record activities from a single mark to a searchable employee roster. Chapter 10 covers text files, student records and direct access to a number file. The examples create virtual files for each run. You can edit the data and inspect the program and its declaration tables.

The 59 3ème SI lessons include 121 checks. Predict exact output before writing an instruction, build linked TDNT and TDO rows, then write loops and complete routines. Later checks cover both sorting methods, binary search, a staff register and direct file access. Every chapter across the three tracks includes a new application with an independent retry. Coding checks run in the relevant edition and compare the output with test cases. Selected tasks also check execution evidence for the method.

**Read chapter** opens the explanations and worked examples together, in English or French. For instance, `learn.html#read/6` covers sorting. Reading leaves your exercise progress and saved place unchanged. Each lesson also opens with its own explanation. In 3ème SI, each check follows the explanation and worked example. Two hints and a partial solution are available before revealing the correction. Solve a different question for credit after a reveal. During the retry, you can reopen the first solution without losing your draft.

Across all three tracks, missed review questions link back to the lessons they assess. Passing a review marks those lessons as tested while keeping your practice position, answers, examples and guided work. Projects still require a separate pass. When devices edit the same retry or answer independently, sync keeps a recoverable copy of conflicting work.

For a 3ème SI, 4ème SI or Faculté lesson, define a bilingual page in `apps/web/src/features/learn/basics/reader/` and register it in the chapter’s page collection. Include two versions of each lesson question and a separate pair for the chapter review. For optional illustrated activities, keep the same lesson ID in `basics/bac` or `basics/fac` and register the activity in `basics/syllabus.ts`. Use `reader/fac/v2.ts` for inline V2 code questions. Ask a concrete question, explain the idea, then work through a different example before the exercise. Write prompts that state the goal, the controls to use and how to tell when the task is finished. Define new symbols and give all constraints before asking for a prediction. For a sequence of instructions, give each turn its own question about what the next line should accomplish. Chapter projects keep their independent brief and empty editor.

The 3ème SI course includes 59 lessons across ten chapters. Each chapter also offers a ten-question review and a separate project. Passing the review validates the lessons. Revealing a project solution saves your draft and opens a different assignment for credit. Write the entire program and its declarations in an empty editor. **Run code** uses your own input. **Check all cases** tests your program and shows the first mismatch. Your source, input and declaration tables are saved locally. You can switch languages, resume an unfinished step or retry a completed one without losing credit. The course guide uses Lycée declarations and leaves your Playground edition unchanged.

**Practice** (`practice.html`) contains the original algorithm map, guided exercises and challenges. The exercises keep their Faculté indexing. Old Learn links to the map, problems and reviews open the corresponding Practice screen.

**Profile** (`profile.html`) shows Learn progress by study level, Practice progress and scheduled reviews, solved challenges, private exercises and publication requests. The history filter combines recorded Practice attempts with exercise runs and checks. Earlier official results still count toward progress even when there is no dated attempt. Playground code and declarations are kept in this browser, separately per account and mode.

**Challenges → Explore** (`challenges.html`) groups problems by the last required chapter. Official and published community problems share one search and an optional source filter. Choose 3ème SI (`#course`), Bac (`#bac`) or Faculté (`#fac`) in the running app. Filter by chapter, difficulty or progress. Run with your own input or check the full set of cases. A solution must match the expected outputs and pass the listed method checks. Revealing a solution keeps the draft and gives no completion credit.

**Routines only** is available for 35 challenges. Try `challenges.html#fac/positions` for a V2 procedure with two reference parameters or `challenges.html#bac/halve` for a recursive V1 function. Complete the provided signatures and expand the caller to inspect the available types and the input and output code. Use a scoped TDO for local V1 declarations. Both Run and Check use the same caller. Switching to **Full program** keeps a separate draft. Earlier full programs and completion history are preserved.

**Method checks** run inside the grading worker for projects and challenges. The interpreter reports operations that actually execute. The checker follows values through assignments, control flow, calls and files, then looks for exercise-specific evidence across the cases. For example, binary search exercises include longer inputs to distinguish midpoint probes from a scan. A failed method check explains what was missing even when all outputs match. These checks are educational heuristics. Unusual correct approaches can be missed, and passing finite cases cannot prove arbitrary program behavior. Previously completed work keeps its credit. Recheck it to see method results.

The Faculté collection adapts TD1–TD4, linked lists and stacks, with an extra queue exercise. The Bac problems adapt selected questions from Tunisian Sciences de l’informatique exams. Links in each problem open scans from the [Devoirat archive](https://www.devoirat.net/examens-bac-tunisie/). Input limits and output formats are specific to these coding exercises.

### Take a mock exam

In **Challenges → Mock exam** (**Défis → Examen blanc**), pick a track, up to five topics, a difficulty and 30, 60 or 90 minutes. Leave topics blank for a mixed paper. Preview the breakdown out of 20. Extra time leaves the questions and marks unchanged. Narrow selections can give shorter papers.

- **Timed exam** shows the rules and mark allocation. The clock begins when you confirm **Start timer**. It keeps running when you leave, close the browser or change the interface language. Opening a printable paper instead reveals the questions without starting a timer.
- Answer in any order. Enter the trace, write the code and flag questions for review. School editions use declaration tables. Faculté uses inline declarations. Routine questions supply signatures and a caller. Scratch work is separate. The writing editor has line numbers and coloring only.
- **Review & submit** lists missing parts. Confirm to lock the whole paper. At expiry the last eligible answers are locked, including on the next visit if you closed the page. Grading begins only after submission. A worker interruption leaves the score pending. Retry grading or reopen the same submission from Profile.
- The report separates the hand trace, behavior groups and required methods. **Explain my mistake** opens the original submission on the failing input in X-Ray. **Practice copy** lets you edit a separate draft, rerun checks and compare it with the original. **Retest weak topics** opens a new preview without starting a timer.

See [how exam marks work](docs/exam-marking.md) for scoring, limitations and calibration examples.

Timed attempts use the device clock, IndexedDB and Web Locks on a secure origin. One workspace per browser profile can write at a time. Return through **Profile → Mock exams** in the same browser and account or guest profile. Exam records are device-local and separate from Challenge results and cloud sync. An already open exam works offline. Loading the app again requires connectivity. If saving fails, keep the tab open, export a JSON copy of your work and retry. Export is for recovery by hand. It does not restart an exam. These are personal simulations with local tests and deadlines.

The reviewed [exam bank](apps/web/src/features/challenges/exam/bank.ts) covers 75 official challenges. Ten have a [variant](apps/web/src/features/challenges/exam/variants.ts). Estimates and mark weights are provisional. Run `npm test -- exam` for the generator and attempt checks. After a build, `npm run test:journeys` includes the exam browser tests.

### Generate challenges from an exercise

Choose **Challenges → Paste exercise** or paste text directly on the challenge list with Ctrl+V or ⌘V. Verify the exercise, level and assistant before choosing to generate. Pasting alone does not submit the exercise. Use the hosted Groq assistant with a free-tier server key, run Ollama locally, or copy the prompt to a free assistant. Each question has its own reference checks and saved progress under **My exercises**. See [assistant setup and privacy](docs/EXERCISE-ASSISTANT.md).

### My exercises

Open **Challenges → My exercises** to resume an unfinished exercise, search your saved sheets, filter by status or level and compare possible duplicates. Choose **Try a connected example** to write two functions and use them together in a final program. **Attempt history** lets you inspect the results of each run or check and restore an earlier draft.

Use **New collection** or **Organize** to group saved questions from one study level. In **Edit links**, select which earlier routines each answer must use. **Export with history** saves a portable JSON backup including your code. Use **Import collection** to open a separate copy in another browser. [Read about linking, backup and recovery](docs/EXERCISE-ASSISTANT.md#connected-collections).

In **Import JSON**, choose **V1 · Recursion** to write a function or **V2 · Var array** to update an array without a caller. Try the first example with **Run code**, then choose **Check all cases**. To author your own, paste JSON or open a local file and select **Check and open**. [See the definition format and examples](docs/CHALLENGE-ENGINE.md).

Local exercises are experimental. The browser checks the supplied solution against the examples and uses it for extra seeded cases. A local pass is provisional. The catalog, its scores and saved work stay separate.

To add a catalog problem, use a stable ID and the track’s local chapter number in `apps/web/src/features/challenges`. Include bilingual instructions, an explanation, a complete solution and at least three cases. The first case supplies the visible example. Use `|` between lines. Add the method requirements in `apps/web/src/grading/rubrics.ts` and register any learner-written routines in `grading/routines.ts`. Run `npm test -- challenges grading` to check the catalog and execute solutions in their assigned editions.

### Accounts and cloud synchronization

[Configure Supabase Google sign-in, email links and Vercel](docs/SUPABASE.md) to enable optional accounts. On the original device, sign in and select **Account → Copy guest work** to merge saved progress, exercises and attempt history. Guest originals stay on the device. Signed-in learners can use **Sync now** to receive edits from another device. The hosted assistant requires account and shared usage limits. Review the [account rollout checklist](docs/ACCOUNT-ROLLOUT.md) before enabling it. Use **Privacy** to export or remove local work and request account deletion.

[Enable Community challenges and assign a moderator](docs/COMMUNITY.md) to accept publication requests. Anyone can solve approved challenges. Signed-in learners can propose a copy of a private exercise or report a problem.

Learn, Practice and Challenges share a language preference and save progress separately in the same browser. Existing drafts, completions and scheduled reviews remain in Practice. Solving an exercise schedules a review after three days, or one day with hints. Successful unaided reviews extend the interval to seven and then fourteen days. Reviews start with fresh code and keep your original draft separate.

```sh
npm test
npm run build
npm start -- --run examples/linked-list.algo
npm run playground:preview
```

`npm run build` builds all six workspaces. The static playground build is in `apps/web/dist`. To build only the playground and its dependencies, use `npm run playground:build`.

## Release checks

See [release and pilot procedures](docs/RELEASE.md) for CI, local verification, database recovery, rollback and public health checks.

## Vercel

Use the repository root (`.`) as the Vercel Root Directory. Leave custom install, build and output overrides off so Vercel reads `vercel.json`. It runs `npm ci --include=dev`, builds the web workspace and its dependencies with `npm run playground:build` and publishes `apps/web/dist`. Use Node.js 24.x.

If your existing project uses `apps/web` as its root, enable **Include source files outside of the Root Directory in the Build Step** so Vercel can see the lockfile and all workspaces under `packages/`. The configuration in `apps/web/vercel.json` installs from the repository root, runs `npm run build` in the web workspace and publishes `dist`. Remove any install override that omits development dependencies, then redeploy without the old build cache.

## Workspaces

| Workspace                   | Responsibility                                                    |
| --------------------------- | ----------------------------------------------------------------- |
| `packages/algo-core`        | Lexer, parser, semantic analysis, interpreter, and language tests |
| `packages/algo-testing`     | Typed sample generation, size links, bulk paste and quick calls   |
| `packages/algo-grading`     | Shared runtime evidence, method checks and output normalization   |
| `packages/challenge-engine` | JSON validation, seeded cases, direct calls and grading           |
| `packages/algo-cli`         | File handling, command flags, terminal input and output           |
| `apps/web`                  | Browser editor and execution in a Web Worker                      |

Both clients use the public `@algo/core` entry point. `compile(source)` returns a prepared program or a diagnostic. `run(program, io)` executes a prepared program with client-supplied input and output. `compileRoutines(source, edition)` exposes standalone routine signatures and an `invoke(request, io)` method that runs each call with fresh state. `inspectTokens` and `inspectAst` support CLI inspection.

The language spec and grammar are in [docs](docs/), and example programs are in [examples](examples/).
