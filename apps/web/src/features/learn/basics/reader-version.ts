// Only Écrire inserted a new check before an existing one. Normalize both
// sides of an offline merge before comparing their answer positions.
export function upgradeOutputLesson(saved: Record<string, unknown>) {
  if (saved.readerVersion === 3) return;
  const entries = saved.attempts as
    | Record<
        string,
        {
          position: number;
          completed?: boolean;
          study?: { values?: unknown[]; hints?: number; revealed?: boolean };
        }
      >
    | undefined;
  const display = entries?.display;
  if (!display) return;
  if (display.position === 1) {
    display.position = 2;
    display.completed = true;
  } else if (
    display.position === 0 &&
    (display.study?.values?.length ||
      display.study?.revealed ||
      display.study?.hints)
  ) {
    display.position = 1;
  }
}
