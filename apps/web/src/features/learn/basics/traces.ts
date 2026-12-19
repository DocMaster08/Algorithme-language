// A frame records the state *before* a decision. The last frame is the result.
// Copy each row so stepping back never observes a later swap.
export interface Frame {
  values: number[];
  comparisons: number;
  swaps: number;
  active: number[];
  fixed: number;
  low: number;
  high: number;
  candidate?: number;
  pass?: number;
  sorted?: boolean;
  found?: boolean;
}
export function frame(values: number[], extra: Partial<Frame> = {}): Frame {
  return {
    values: [...values],
    comparisons: 0,
    swaps: 0,
    active: [],
    fixed: 0,
    low: 0,
    high: values.length - 1,
    ...extra,
  };
}
function exchange(row: number[], i: number, j: number) {
  [row[i], row[j]] = [row[j]!, row[i]!];
}
export function bubbleTrace(values: number[]) {
  const row = [...values],
    frames: Frame[] = [];
  let comparisons = 0,
    swaps = 0,
    pass = 0;
  do {
    pass++;
    let sorted = true;
    for (let i = 0; i < row.length - 1; i++) {
      frames.push(
        frame(row, { comparisons, swaps, active: [i, i + 1], pass, sorted }),
      );
      comparisons++;
      if (row[i]! > row[i + 1]!) {
        exchange(row, i, i + 1);
        sorted = false;
        swaps++;
      }
    }
    frames.push(frame(row, { comparisons, swaps, pass, sorted }));
    if (sorted) break;
  } while (true);
  frames.push(frame(row, { comparisons, swaps, fixed: row.length }));
  return frames;
}

export function selectionTrace(values: number[]) {
  const row = [...values],
    frames: Frame[] = [];
  let comparisons = 0,
    swaps = 0;
  for (let fixed = 0; fixed < row.length - 1; fixed++) {
    let candidate = fixed;
    for (let i = fixed + 1; i < row.length; i++) {
      frames.push(
        frame(row, {
          comparisons,
          swaps,
          fixed,
          candidate,
          active: [candidate, i],
        }),
      );
      comparisons++;
      if (row[i]! < row[candidate]!) candidate = i;
    }
    frames.push(frame(row, { comparisons, swaps, fixed, candidate }));
    if (candidate !== fixed) {
      exchange(row, fixed, candidate);
      swaps++;
    }
  }
  frames.push(frame(row, { comparisons, swaps, fixed: row.length }));
  return frames;
}

export function searchTrace(values: number[], target: number, binary: boolean) {
  const frames: Frame[] = [];
  let low = 0,
    high = values.length - 1,
    found = false;
  while (low <= high) {
    const probe = binary ? Math.floor((low + high) / 2) : low;
    frames.push(
      frame(values, { comparisons: frames.length, low, high, active: [probe] }),
    );
    if (values[probe] === target) {
      found = true;
      break;
    }
    if (binary && values[probe]! > target) high = probe - 1;
    else low = probe + 1;
  }
  frames.push(
    frame(values, {
      comparisons: frames.length,
      low,
      high,
      found,
      active: found ? frames.at(-1)!.active : [],
    }),
  );
  return frames;
}

// Compare like with like. Pass checks and placement frames aren't value comparisons.
export function comparisonFrames(frames: Frame[]) {
  return frames.filter(
    (f, index) => f.active.length > 0 || index === frames.length - 1,
  );
}
