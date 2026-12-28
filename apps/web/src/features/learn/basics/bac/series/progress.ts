import { progressStore } from "../../../../challenges/storage.js";
import type { Attempt } from "../../progress.js";
import { inventory } from "./inventory.js";
export const workbookKey = "algo.learn.bac65.v1";
type State = {
  original?: string[];
  position: 0 | 1;
  completed: boolean;
  study: NonNullable<Attempt["study"]>;
};
export type WorkbookProgress = {
  attempts: Partial<Record<number, State>>;
  last?: number;
};
export function freshExercise(): State {
  return {
    position: 0,
    completed: false,
    study: { values: [], hints: 0, variant: 0 },
  };
}
export function advanceExercise(a: State, pass: boolean) {
  if (a.position === 1) return;
  if (pass) {
    a.position = 1;
    a.completed = true;
  } else if (!a.study.revealed) {
    a.original = a.study.values.slice();
    a.study = { values: [], hints: 0, variant: 1, revealed: true };
  }
}
export function restartExercise(a: State) {
  delete a.original;
  a.study = freshExercise().study;
  a.position = 0;
}
export function restoreWorkbook(raw: string | null): WorkbookProgress {
  const result: WorkbookProgress = { attempts: {} };
  try {
    const saved = JSON.parse(raw ?? "{}") as WorkbookProgress;
    for (const { no } of inventory) {
      const a = saved?.attempts?.[no];
      if (!a || typeof a !== "object") continue;
      const s = a.study,
        retry = s?.revealed === true || s?.variant === 1;
      const clean = (cells: string[]) =>
        Array.isArray(cells)
          ? cells
              .slice(0, 32)
              .map((v) => (typeof v === "string" ? v.slice(0, 4000) : ""))
          : [];
      const values = clean(s?.values);
      result.attempts[no] = {
        ...(a.original && retry ? { original: clean(a.original) } : {}),
        completed: a.completed === true,
        position: a.completed === true && a.position === 1 ? 1 : 0,
        study: {
          values,
          hints: [1, 2, 3].includes(s?.hints) ? s.hints : 0,
          variant: retry ? 1 : 0,
          ...(retry ? { revealed: true } : {}),
        },
      };
      if (saved.last === no) result.last = no;
    }
  } catch {
    /* Keep a damaged local save from blocking the workbook. */
  }
  return result;
}
export function loadWorkbook() {
  try {
    const progress: WorkbookProgress = { attempts: {} };
    return Object.assign(
      progress,
      restoreWorkbook(progressStore.getItem(workbookKey, progress)),
    );
  } catch {
    return restoreWorkbook(null);
  }
}
export function saveWorkbook(progress: WorkbookProgress) {
  try {
    progressStore.setItem(workbookKey, JSON.stringify(progress), progress);
    return true;
  } catch {
    return false;
  }
}
