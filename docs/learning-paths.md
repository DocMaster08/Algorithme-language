# Learning paths and accessibility review

## Moving between activities

**Keep practising** opens at the end of a Learn lesson. You can also open it while working. Choose a guided Practice activity, an official challenge or a runnable Playground example. **Related activities** in Practice and Challenges leads back to the source lesson when the activity matches. Opening an activity directly uses a suggested lesson for its topic. Private and community challenges retain their existing chapter links.

Try [Shrink the interval](https://web-eight-iota-37.vercel.app/learn.html#search/narrowRange), then follow **Find 9**, **First qualifying score** and the V1 binary search experiment. Compare the middle indices for a present and an absent target. The links carry a lesson identifier. Answers, programs and scores stay in their respective tools.

Playground uses V1 for 3ème SI and 4ème SI and V2 for Faculté. Each experiment saves its own draft in this browser, including inputs and declarations. **My Playground** returns to the ordinary workspace. Practice retains its V2 conventions.

Every Bac lesson has a direct 3ème SI prerequisite. [A sum of powers](https://web-eight-iota-37.vercel.app/learn.html#bac/powerSeries) retains the saved lesson ID `series`. The [Bac workbook](https://web-eight-iota-37.vercel.app/learn.html#bac/series) keeps its original bookmark and separate progress. Exercises 34, 35 and 41 return to the lesson.

## Saving and recovering work

Learn, Practice, the Bac workbook and Challenges save to IndexedDB as you edit. The first visit copies existing guest progress and leaves the older records intact. Guest work is shared by anyone who uses the same browser profile on the same site. Accounts have separate stores. Check the save status before leaving. If saving fails, keep the tab open, download the unsaved work, allow site storage and choose **Retry**.

Concurrent saves merge independent activities. If another tab changes your work, load the other tab’s changes when you are ready. **Recovered versions** lets you select and copy earlier answers or download the complete record as JSON. These downloads contain personal work. They are for manual recovery.

Playground saves on this device only, with separate program and routine drafts. Opening a file or an example after editing lets you cancel, keep a copy or download your source first. **Restore previous draft** swaps the active draft with its last backup, including inputs. A later replacement can replace that backup. Save a file for longer-term storage.

Use **Save .algo** in Playground, course projects, Challenges or Practice code editors. The file contains UTF-8 source with V1 declarations assembled into the program. Inputs, test arguments, progress and virtual files stay outside the source file. Reopen in the appropriate mode and edition.

## Navigation and execution

Each page displays its destination while loading. If startup is slow, Retry and Back appear after four seconds. A failed activity import leaves the main menu available. Retry reloads the current URL so the browser can fetch the current asset names after a deployment. Offline navigation between pages keeps the current screen open until you reconnect. This does not provide a fully offline installation.

After a run, use **View output** or **See error** to reach the result. Editing the code, input or declarations cancels the running program and clears the previous output. If the browser cannot start the interpreter, retry the run. A startup failure does not count as a failed answer.

Profile reads the most recent activity first using a time index added to version 2 of each local database. Open tabs running an earlier release may need a reload during the upgrade. Returning accounts can open their local work while synchronization checks for newer changes. Choose **Load newer work** after saving any active edits.

### Browser checks

Run `npm run build` followed by `npm run test:experience` in a guest build. Tests exercise both languages, slow and failed downloads, navigation races, keyboard focus, mobile widths, execution failures and output invalidation. The script checks initial decoded JavaScript and stylesheet sizes in decimal kB. Budgets cover the five entry screens. Opening a lesson, exercise or debugger can load additional assets.

| Screen     | Initial budget (kB) |
| ---------- | ------------------: |
| Playground |                 450 |
| Learn      |                 710 |
| Practice   |                 390 |
| Challenges |                 840 |
| Profile    |                 800 |

### Student journeys

After a guest build, run `npm run test:journeys`. The default browser is Chrome. Set `BROWSER_CHANNEL` to `msedge`, `firefox` or `webkit` to run another engine. Firefox and WebKit require the matching Playwright browser binaries. Each journey uses a fresh local profile. Firefox swaps the languages used for each track so a run with Chrome and Firefox covers both languages throughout.

| Track   | Lesson                 | Challenge        |
| ------- | ---------------------- | ---------------- |
| 3ème SI | foundations/assignment | course/stopwatch |
| 4ème SI | bac/digitText          | bac/swapmax      |
| Faculté | fac/facDeclare         | fac/rotate       |

Each student completes the lesson, repairs the digits exercise in Practice, traces a failing challenge case, compares a corrected program, submits it and answers two distinct revision prompts. The suite checks that clearing revision preserves progress. It also opens a Bac correction after all three hints and verifies that the workbook still shows zero completed exercises.

Profile shows challenge totals across all levels and links to each level. The catalog reports the selected level and source. Practice reviews, [X-Ray revision](xray.md#personal-revision) and the 65 Bac exercises each have separate counts.

The keyboard path covers editing, diagnostics, running, prediction, comparison and focus after closing nested dialogs. Reduced motion, forced colors, 640 × 480 and 320 × 240 CSS pixel viewports, touch input and a reduced viewport for an on-screen keyboard are browser simulations.

For a manual pass, repeat the journeys with NVDA in Firefox and VoiceOver in Safari. Listen for the question, code line, localized feedback and comparison result. Check that Escape returns to the previous control. On a phone, enter a prediction with the software keyboard open, then dismiss it and check that the answer and controls remain visible. Repeat at 200% and 400% browser zoom on desktop.

## Keyboard use

- Use **Skip to content** to focus the page heading. In a lesson or workbook question, the next Tab reaches **Skip to exercise**. It moves focus to the question.
- On a desktop coding question, **Full width** toggles the chapter sidebar without reloading the editor.
- Open **Syntax guide** to focus its search field. Escape closes the dialog and returns focus to the button.
- In Playground, Ctrl+S or Command+S downloads the current source.
- In the Playground code editor, Escape followed by Tab leaves the editor. Tab alone indents.

## Checks performed

The browser review used the local production build in English and French. The 320 CSS pixel sweep checked document overflow, a single main heading, duplicate IDs and visible form controls or links without an apparent name. These checks cover the initial state of each page.

| Area                                                  | Screens per language |
| ----------------------------------------------------- | -------------------: |
| Learn lessons, chapter readings, reviews and projects |                  211 |
| Bac workbook index and exercises                      |                   66 |
| Practice activities                                   |                   21 |
| Official challenges                                   |                   75 |
| Total                                                 |                  373 |

The browser review also covered the keyboard paths above, error focus and successful submission, opening the related activities without revealing a solution, running a V1 and a V2 experiment, and alternating between edited personal and lesson inputs. A 640 × 480 viewport check covered the guide. The regression suite verifies all lesson mappings, return destinations and experiment programs with the appropriate declaration format.

A browser viewport and accessibility tree cannot establish the experience on every device. Physical touch interaction, text-only zoom and spoken output in a dedicated screen reader remain unverified. This review makes no formal accessibility conformance claim.
