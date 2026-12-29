# Algo X-Ray

In Playground, choose **Visualize** (French **Visualiser**) to pause at the first executable instruction. Use the same input, TDO and TDNT rows, or routine arguments you would use for **Run code**. Both Lycée and Faculté are supported.

## Trace your work across the app

- In **Learn**, **Predict in X-Ray** opens a related example in the lesson’s edition. Use the trace button beside a runnable walkthrough or in the syntax guide to inspect that example. **Trace my code** runs the current answer with its sample input. Use **Check answer** separately to submit it.
- In the **Bac workbook**, solution traces appear inside an already available correction. Written exercises offer a related prediction instead. Exercise 61 also offers a short Euler demonstration using `n = 2` and tolerance `0.01`. The exact correction exceeds the recording limit. Its code and grading thresholds stay unchanged.
- In **Practice**, select a sample case and trace your draft. After a failed check, edit your program and choose **Compare repair**. Both versions run with the failed input. The earlier draft is available in memory until the next failure or until you leave the exercise. Run all cases to check the repair.
- In **Challenges** and course projects, use **Trace my input** or **Trace failed case**. You see your submission with the failed input and any supplied caller. Grading answers and reference solutions are excluded. Editing the code, input or declarations returns the button to the current draft.
- In **Playground**, use **Visualize** freely or **Predict my code** on a lesson experiment. A revision link appears when a topic needs attention.

### Personal revision

In **Profile → X-Ray revision**, each suggestion links to a lesson, Practice and a short prediction paused at the relevant instruction. Topics cover assignments, conditions, loops, output, indexing, returns, reference parameters and pointers.

The session score resets when you close X-Ray. This device keeps at most 80 first attempts and array bounds errors per profile. Entries expire at 30 days and are removed the next time the profile or history opens. Stored fields are topic, edition, success, time and, for new predictions, a short identifier for the form of the question. No source or answer is stored in this history. It stays out of account sync and course grades. **Clear revision history** erases this profile’s X-Ray history on this device and leaves grades and Practice reviews intact.

Two misses for the same topic and edition in that history trigger a suggestion. Two consecutive first-try successes on different question forms clear it. A new error restarts the streak. Skipping or retrying the same visit adds no result. Renaming a variable, changing a number or replaying one drill cannot demonstrate both successes. Older results without a question identifier cannot establish a pair. Topics with more misses appear first, with recent misses breaking ties.

### Keyboard and small screens

Tab to a line number, move between executable lines with Up or Down, and use Home or End for the first or last. Press Enter or Space to toggle a breakpoint. Tab again to leave the listing. The history and comparison sliders support arrow keys. Escape closes the current dialog. On narrow screens, expand **Memory before this line** inside a prediction to check the current frame while keeping your answer.

## Predict the next step

Choose **X-Ray · Did they swap?** and **Visualize**. Set a breakpoint on `y ← x`, then **Continue**. Choose **Predict** (**Prédire**). The highlight moves to the instruction you’re about to predict. Look at memory before answering.

1. Try **5**. The interpreter actually stores **8**. Select **Review line** to see where `x ← y` overwrote the only copy of 5.
2. Return to the breakpoint, enable **Predict** again and try **8**. The first-try score still counts that visit once. Another loop iteration gets a fresh attempt. The score lasts only for this debugger session.
3. Open **What if?** (**Et si ?**). In the experiment, insert `tmp ← x` immediately before `x ← y` and replace `y ← x` with `y ← tmp`. Compare the output lines. The original prints `8 8` and the repair prints `8 5`.

Predict also asks about conditions, loop entry, return values and console output. Use **Skip** to move on without scoring. If execution pauses inside a call, resume to check the caller’s prediction. Errors and results that cannot be checked reliably stay unscored.

## Compare two executions

Open **X-Ray · Stalled search**, keep the input at 1 and select **Visualize**. The search starts with two candidates, 0 and 1. It stops after at most four rounds so you can inspect the mistake.

1. Open **What if?** and change `gauche ← milieu` to `gauche ← milieu + 1` in the copy. Select **Compare**, then **First difference**. The midpoint is 0. The original keeps 0 in the interval even after ruling it out.
2. Choose **By line visit** and select the `TantQue` line on each side. On its second visit the repaired loop exits. The original keeps going. Use separate line selectors when edits shift the code.
3. Compare the final outputs. The first number is the candidate and the second is the number of rounds. The result changes from `0 4` to `1 1`.

Both copies run from the beginning in separate workers with the same random seed, declaration tables and routine arguments. You can change the experiment’s source and input. Comparisons cover recorded steps and visible state. A repeated visible loop state can help you spot a stall, but it cannot prove that a loop runs forever. Check each side for diagnostics or recording limits. **Back to X-Ray** returns to the paused session. Experiment edits never change your Playground program.

## Try a breakpoint

1. Open the default greeting example. Select the line number beside the last `Écrire`.
2. Select **Continue**. The green highlight shows the assignment that just ran. The footer names the breakpoint where execution paused. The greeting has already appeared, and the value of `nombre` is now 5. The square has yet to be printed.
3. Choose **Back**. You are before the assignment. Look for the unset value, then choose **Step** to see the change.
4. Step again to see the square. Use the history slider to revisit the states, including after execution finishes.

**Play** advances at the selected speed. **Pause** interrupts playback or a long **Continue**. Select the same number again to remove a breakpoint. Repeated visits to the same line can each stop execution. Breakpoints work during replay as well. The return-to-start control moves to the first recorded step.

## Follow the score

Choose **X-Ray · Follow the score** in Playground’s Examples menu, then select **Visualize**. The example reads three scores. A round worth at least five points earns double.

1. Put a breakpoint on `Écrire("Score", score)`. Select **Continue**. The first round adds 3. The green line shows the addition. The output is still empty.
2. Select **Continue** again. The green highlight matches the explanation. Look for `points * 2` giving 10, then `score + 10` giving 13. Memory shows 13 and output still shows the first score.
3. Choose **Back** to see why the bonus applied. The check mark follows the true path because `5 ≥ 5`. Step forward to see the assignment again.
4. Remove the breakpoint and continue to the end. The three scores are 3, 13 and 17. Change the second input to 4 and try predicting the new total.

## How the diagrams work

- **Assignments and input** show the destination and its values immediately before and after the write. Each target of a multi-value `Lire` gets its own row. **Output** shows the evaluated parts and the line sent to the console.
- **Expressions** show the actual calculation order. A numbered row shows a subexpression, its operands when relevant, and the result. A skipped operand of `ET` or `OU` is marked explicitly. Calls use the value returned during execution.
- **Conditions** show both outcomes of a `Si` test. A check mark identifies the selected path. A false test can lead to another `Sinon Si`. For `Selon`, inspect the selector, the matched label or range, and how many labels were tested.
- **Counted loops** show the bounds, signed step and current comparison. The failed comparison on exit uses the next candidate. That candidate is never written to the counter. The memory table shows the stored value.
- **Conditional loops** show when each test takes place. `TantQue` can skip the body entirely. `Répéter` enters once before testing `Jusqu’à`, then exits on a true result. Inside nested loops, the explanation shows the enclosing iterations.

Use **Expand explanation** for longer calculations. On narrow screens, switch between **Memory & output** and **Explanation** without moving the timeline. The diagrams respect reduced-motion preferences. Replay uses the saved explanation, including on a return from a nested call.

The panel explains completed operations. When an instruction fails, the diagnostic refers to the failure and any visible diagram still describes the earlier successful step. Instructions without a dedicated diagram use the standard stepping view. For large instructions, the panel keeps up to 12 calculation rows including the last result, 12 input targets or output values, and five enclosing loops. A notice marks abbreviated explanations.

## Follow calls and returns

Choose a program with functions or procedures and select **Visualize**. On entry the green line marks the call site. The diagram connects the caller to the new routine and its arguments to the parameters. Use **Calls** to keep the stack open while stepping. The number includes the main program when present. Select **Calls** again to restore the explanation, memory and output.

1. Try **X-Ray · Copy or Var**. Step into `Ajouter(a, b)`. The signature keeps the entry values `Ajouter(2, 10)`. In **Calls**, step through the two assignments. The copy goes from 2 to 3, while the shared parameter goes from 10 to 13. Select the waiting program to check that `a` is still 2 and `b` is now 13.
2. Try **X-Ray · Recursive sum**. Set a breakpoint on `Retourner 0` and **Continue**. Open **Calls**. The top frame is `Total(0)`. Select a waiting frame to see its own `n`, then select the top frame to follow execution again. Step through the returns to see 0, 1, 3 and 6 travel back to their callers. Rewind to inspect the same chain again.

The top row is the active frame. A curved arrow counts repeated calls to the same routine on the stack. The return step keeps the outgoing frame visible until the next step. Selecting a frame changes what you inspect, while the green line still tracks execution. In Faculté you can compare locals with globals and see which names hide globals. In Lycée the main program has its own separate scope. For standalone routines, the diagram starts with the supplied arguments.

## Explore dynamic memory

Select **Visualize** and use **Structures** to expand the diagram. On phones this control switches between code and diagram. Choose **Pointers** to see which variables share an address. Addresses such as `@1` are stable labels for this run. Selecting a cell shows its fields and links in the detail line. Use the arrow keys, **Home** and **End** to move between cells.

Try these examples in either edition.

1. **Shared address** allocates a cell with `Allouer(p)`. After `q ← p`, the names share a single cell. Writing 9 through `q^` changes the value read through `p^`. Step through `Libérer(q)`. The variable `q` becomes `Nil`, while `p` still points to a released address. Trying to follow it would stop the program.
2. **Insert a node** starts with 12 linked to 37. Stop at the output statement to see 25 between them. Rewind one step to see why setting the new node’s link first preserves the rest of the list. The next change to the head’s link bypasses 25. It remains reachable through `milieu` until released.
3. **Stack · LIFO** pushes 4 then 7. The vertical stack shows the top first. Predict which value will leave first, then follow the two pops. The output is 7 then 4.
4. **Queue · FIFO** adds the same two values at the rear. Removing from the front prints 4 then 7. The last removal empties the queue. Watch the rear pointer get cleared in a separate instruction.
5. **Lost address** deliberately drops the last reference to a live cell. Go back one step and compare `q` with `p`. Replace the final `q ← Nil` with `Libérer(q)` and run again to remove the warning.

For your own linked records, choose the starting pointer and the link to follow in the Structures menu. A repeated address ends the diagram with a cycle marker. Auto recognizes common stack names such as `sommet` and queue pairs such as `tete` and `queue`. Choose a list, stack or queue view manually for other names. Push, pop, enqueue and dequeue labels compare consecutive chains of addresses. The same value can occur in several distinct cells. Array-backed structures keep their array view.

X-Ray checks lost addresses between main-program instructions, including after calls return. This avoids false warnings for temporary values still in a call. The check includes pointers inside populated arrays, records and saved binary records. The heap view follows up to 64 roots and 64 reachable cells, with a shared budget of 192 visits to values and their members. A partial view skips the loss check. The first eight lost addresses are shown. Warnings are for inspection only and have no effect on execution or grading.

## Inspecting arrays, matrices and records

When the selected call frame contains a structure, the diagram appears below the program. Choose **Structures** to give the diagram the full code pane. Choose **Code** to return. On a phone, use the same button to switch between code and the diagram. The explanation and playback controls remain available.

**Auto** follows the structure used by the instruction, giving priority to a write. Choose a name in the selector to keep inspecting that structure while it is available in the current call. Select an individual cell to see its address and value. Activate a nested value marked ↗ to open it, then choose the parent in the selector to return.

The caption identifies reads, writes, and operations that do both. A blue cell was read. Gold marks a write or a changed value. An arrow shows the previous and current values when both are known and different. A write can leave a value unchanged. A dash marks an unset value and a question mark means the recorder lacks enough information.

### Three experiments

1. **X-Ray · Swap two cells** reads five integers. Set a breakpoint on `T[4] ← temp`. Compare the blue source `T[4]` and the gold destination `T[0]`. They both hold 9 at this point. Step once to see the saved 7 move into the last cell, then rewind.
2. **X-Ray · Matrix diagonal** fills a three-by-three matrix. Stop at `somme ← somme + M[i,i]` and step once. The highlighted row and column intersect at the value just read. Repeat for the next two rows. The sum is 1 + 5 + 9 = 15.
3. **X-Ray · Student records** copies the first student's record. Continue to the end, choose `T`, then open the first student. Compare `T[0].Note` with `copie.Note`. The original is 14 and the copy is 15.

The diagram uses the actual declared or allocated bounds. A page contains up to 12 array elements or six rows by eight columns. Page buttons move through indices, rows and columns without executing code. The next step follows the active cell again. For large structures, paging only shows values saved in the selected snapshot. The recorder limits access tracking to 128 operations per step and field descriptions to 64 per record and 256 per snapshot.

## Reading the display

- A step corresponds to an instruction, condition check, return or completion. A loop can revisit its header. A `Répéter` loop revisits its `Jusqu’à` test. Declaration lines and comments are skipped.
- The memory table shows the state produced by the highlighted instruction. Before the first step, the highlight previews where execution will start. A runtime diagnostic points to the failing instruction and preserves the last recorded values. An arrow compares a value with the preceding recorded state in the same call. `Var` identifies a reference parameter. Use the call selector to examine the caller while a routine is running. Recursive calls have separate entries. A return shows the outgoing frame and the function result when present.
- Arrays and records show a count of populated entries in braces, followed by populated members. Pointer labels such as `@1` identify shared storage for this run. Look for `@1^` to see its contents. Released aliases are labelled separately from `Nil`.
- Output and the input count follow the selected step. Rewinding reads saved snapshots. Forward steps replay them until the most recent point, then resume the suspended interpreter. Replaying never consumes another input, repeats a write or draws another random value.
- On an error, inspect the last recorded state and the diagnostic. Close X-Ray to edit your draft. Opening it again starts a fresh execution with a new history.

## Keyboard and limits

Use **Tab** to reach the numbered breakpoint buttons, frame selector, history and playback controls. Activate buttons with **Space** or **Enter**. Inside a structure, use the arrow keys to inspect cells and **Home** or **End** to reach the first or last visible cell. On playback buttons, use **←** and **→** for back and step. On the slider, use the arrows or **Home** and **End** to move through recorded history. **Esc** closes X-Ray and stops the worker.

History stays in memory for the open dialog. Recording stops at 2,500 snapshots or 8 million serialized snapshot characters, whichever comes first. Earlier steps remain available. Each snapshot shows up to 16 innermost frames and 128 memory entries in total. Deep members and long values may be abbreviated. A partial-view notice flags these limits. Use a smaller input to inspect more detail.

The viewer accepts at most 3,000 lines and 100,000 source characters. The Playground output limit still applies. A ten-second watchdog covers active execution between stops. Time spent paused or replaying is excluded.
