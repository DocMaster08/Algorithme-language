# Algo X-Ray

In Playground, choose **Visualize** (French **Visualiser**) to pause at the first executable instruction. Use the same input, TDO and TDNT rows, or routine arguments you would use for **Run code**. Both Lycée and Faculté are supported.

## Try a breakpoint

1. Open the default greeting example. Select the line number beside the last `Écrire`.
2. Select **Continue**. The highlighted instruction is about to run. The greeting has already appeared, and the value of `nombre` is now 5. The square has yet to be printed.
3. Choose **Back**. You are before the assignment. Look for the unset value, then choose **Step** to see the change.
4. Step again to see the square. Use the history slider to revisit the states, including after execution finishes.

**Play** advances at the selected speed. **Pause** interrupts playback or a long **Continue**. Select the same number again to remove a breakpoint. Repeated visits to the same line can each stop execution. Breakpoints work during replay as well. The return-to-start control moves to the first recorded step.

## Follow the score

Choose **X-Ray · Follow the score** in Playground’s Examples menu, then select **Visualize**. The example reads three scores. A round worth at least five points earns double.

1. Put a breakpoint on `Écrire("Score", score)`. Select **Continue**. The first round adds 3. The green line is the next instruction, so the output is still empty.
2. Select **Continue** again. The gold line number identifies the instruction explained in the panel. Look for `points * 2` giving 10, then `score + 10` giving 13. Memory shows 13 and output still shows the first score.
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

## Reading the display

- A step corresponds to an instruction, condition check, return or completion. A loop can revisit its header. A `Répéter` loop revisits its `Jusqu’à` test. Declaration lines and comments are skipped.
- The memory table shows values before the highlighted instruction. An arrow compares a value with the preceding recorded state in the same call. `Var` identifies a reference parameter. Use the call selector to examine the caller while a routine is running. Recursive calls have separate entries. A return shows the outgoing frame and the function result when present.
- Arrays and records show a count of populated entries in braces, followed by populated members. Pointer labels such as `@1` identify shared storage for this run. Look for `@1^` to see its contents. Released aliases are labelled separately from `Nil`.
- Output and the input count follow the selected step. Rewinding reads saved snapshots. Forward steps replay them until the most recent point, then resume the suspended interpreter. Replaying never consumes another input, repeats a write or draws another random value.
- On an error, inspect the last recorded state and the diagnostic. Close X-Ray to edit your draft. Opening it again starts a fresh execution with a new history.

## Keyboard and limits

Use **Tab** to reach the numbered breakpoint buttons, frame selector, history and playback controls. Activate buttons with **Space** or **Enter**. On a button, use **←** and **→** for back and step. On the slider, use the arrows or **Home** and **End** to move through recorded history. **Esc** closes X-Ray and stops the worker.

History stays in memory for the open dialog. Recording stops at 2,500 snapshots or 8 million serialized snapshot characters, whichever comes first. Earlier steps remain available. Each snapshot shows up to 16 innermost frames and 128 memory entries in total. Deep members and long values may be abbreviated. A partial-view notice flags these limits. Use a smaller input to inspect more detail.

The viewer accepts at most 3,000 lines and 100,000 source characters. The Playground output limit still applies. A ten-second watchdog covers active execution between stops. Time spent paused or replaying is excluded.
