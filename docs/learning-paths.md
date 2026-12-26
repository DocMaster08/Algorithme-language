# Learning paths and accessibility review

## Moving between activities

**Keep practising** opens at the end of a Learn lesson. You can also open it while working. Choose a guided Practice activity, an official challenge or a runnable Playground example. **Related activities** in Practice and Challenges leads back to the source lesson when the activity matches. Opening an activity directly uses a suggested lesson for its topic. Private and community challenges retain their existing chapter links.

Try [Shrink the interval](https://web-eight-iota-37.vercel.app/learn.html#search/narrowRange), then follow **Find 9**, **First qualifying score** and the V1 binary search experiment. Compare the middle indices for a present and an absent target. The links carry a lesson identifier. Answers, programs and scores stay in their respective tools.

Playground uses V1 for 3ème SI and 4ème SI and V2 for Faculté. With browser session storage available, each experiment keeps its own draft in the tab, including its inputs and declarations. **My Playground** returns to the ordinary workspace. Practice retains its V2 conventions.

Every Bac lesson has a direct 3ème SI prerequisite. [A sum of powers](https://web-eight-iota-37.vercel.app/learn.html#bac/powerSeries) retains the saved lesson ID `series`. The [Bac workbook](https://web-eight-iota-37.vercel.app/learn.html#bac/series) keeps its original bookmark and separate progress. Exercises 34, 35 and 41 return to the lesson.

## Keyboard use

- Use **Skip to content** to focus the page heading. In a lesson or workbook question, the next Tab reaches **Skip to exercise**. It moves focus to the question.
- On a desktop coding question, **Full width** toggles the chapter sidebar without reloading the editor.
- Open **Syntax guide** to focus its search field. Escape closes the dialog and returns focus to the button.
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
