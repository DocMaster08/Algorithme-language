# How mock exams are marked

These personal simulations run on the learner’s device. The tests and clock are local. Use the score for revision. A supervised assessment would need separate controls and human review.

## The marking contract

The start dialog publishes each question’s hand-trace marks, code marks and group weighting. The paper fixes the challenge edition, bilingual instructions, caller, tests, trace answer and rubric. New attempts also store the case-to-group mapping and worked solution. For older Phase 2 papers the marker uses their stored cases, including the five-case alternate binary-search question. It never adds later tests to that paper.

- The trace is a separate prediction of the output. Whitespace at the ends of lines is ignored. Output order and internal spaces matter.
- Code marks are split equally between the published groups. Each distinct input within a behavior group carries an equal share of that group. Repeating an input adds no points. A program that fails one case can pass others. A fixed sample output with no observed input dependence when different outputs are required earns no code marks.
- Required techniques are listed with the question. The method group shares its points equally across these checks. The interpreter collects runtime evidence from completed executions. A technique in unreachable code earns no marks. If all outputs match but method evidence is missing, the report identifies the disputed points. A self-review records the learner’s assessment separately. Neither it nor a practice repair can change the automatic result.
- Empty or noncompiling answers earn no execution or method marks. Independently correct hand traces keep their marks. A program exceeding execution or output limits fails that case. Worker failures and missing evidence leave the paper pending. Retry uses the locked answers. The marker sums unrounded values and rounds the final total to hundredths. Displayed rows may differ by a hundredth when added.

## Calibration examples

For a 10-mark first-qualifying-score problem, give 2 each for trace, ordinary thresholds, earliest qualifying position, boundaries and binary search.

| Submission                                                 | Expected automatic mark                         |
| ---------------------------------------------------------- | ----------------------------------------------- |
| Correct program and trace                                  | 10/10                                           |
| Correct trace and linear scan passing every behavior group | 8/10 with 2 method points identified for review |
| Correct program and wrong trace                            | 8/10                                            |
| Syntax error and correct trace                             | 2/10                                            |
| Worker unavailable                                         | Pending                                         |

For a 20-mark postage question, 4 points go to the trace. Each of the three code groups receives 16/3. A submission with a correct trace, correct ordinary output, detected branch and two of three boundary cases earns 4 + 16/3 + 16/3 + 32/9, or 18.22/20. A repair can earn 20/20 in practice while the original remains 18.22/20.

For pilot calibration, have a teacher score anonymized examples independently using the published groups. Compare each group before the total, especially alternative algorithms, recursion, linked structures and borderline answers. Dynamic evidence is heuristic. Finite tests cannot prove general correctness or detect every hard-coded lookup.

## Studying a result

Open a question from the score breakdown. The correction shows the trace or a small failing input, the actual and expected output when available, any diagnostic, and a worked solution. X-Ray runs the submitted program on that input. For a mismatched output, prediction targets the first differing write when available. Long traces may stop earlier for an intermediate prediction. A syntax error has no executable trace until repaired.

Use the practice copy to change code and declarations, check the full rubric or compare both executions. Retest opens an editable preview for up to five primary topics ranked by lost marks. It uses mixed difficulty, keeps the time accommodation and prefers unfamiliar material. A separate single-question preview is available for challenges with a reviewed variant. Only confirming the timer creates another attempt.
