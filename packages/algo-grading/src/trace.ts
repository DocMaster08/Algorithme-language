import type {
  ExecutionObserver,
  RuntimeLocation as Slot,
  RuntimeValue,
  Statement,
  SubprogramDeclaration,
} from "@algo/core";

// A small dynamic slice. Marks follow assignments, branches, return values,
// reference parameters and file contents. Only a summary leaves the worker.
type Marks = Set<string>;
function merge(into: Marks, from?: Marks) {
  if (from) for (const mark of from) into.add(mark);
}
interface Cell {
  marks: Marks;
  parent?: Cell;
  key?: string;
  slot: Slot;
  members?: Map<string, Cell>;
  value?: RuntimeValue;
  lastWrite?: number;
  previousWrite?: number;
  lastRead?: number;

  popping?: boolean;
  fifoHead?: number;
  served?: number;
}
interface Call {
  name: string;
  refs: Map<Cell, number>;
}
export class Evidence implements ExecutionObserver {
  private cells = new WeakMap<Slot, Cell>();
  private files = new WeakMap<object, Marks>();
  private stack: Marks[] = [];
  private current: Marks = new Set();
  private calls: Call[] = [];
  private argumentSizes: readonly number[] = [];
  private written = new Set<string>();
  private outputMarks: Marks = new Set();
  private actions: Marks = new Set();
  private allocations = 0;
  private releases = 0;
  private links = 0;
  private pointerFields = new Set<string>();
  private probes = new Set<number>();
  private firstProbe: number | undefined;
  private iterations = 0;
  private draws = 0;
  private drawBounds?: string;
  private inputs = 0;
  private deepest = 0;
  private fileReads = 0;
  private comparisons = 0;
  private moves = 0;
  private swapPairs = 0;
  private lastMove:
    { array: Cell; from: number; old: RuntimeValue | undefined } | undefined;
  private reads: number[][] = [];
  private outerCalls = new Map<string, number>();

  private cell(slot: Slot) {
    let cell = this.cells.get(slot);
    if (!cell) {
      cell = { marks: new Set(), slot };
      this.cells.set(slot, cell);
    }
    return cell;
  }
  member(slot: Slot, container: Slot, key: string) {
    const parent = this.cell(container);
    const members = (parent.members ??= new Map());
    let child = members.get(key);
    if (!child) {
      child = { slot, parent, key, marks: new Set() };
      members.set(key, child);
    }
    this.cells.set(slot, child);
  }
  private push(marks: Marks) {
    this.stack.push(this.current);
    this.current = marks;
    this.reads.push([]);
  }
  private pop(propagate: boolean) {
    const finished = this.current;
    this.current = this.stack.pop()!;
    this.reads.pop();
    if (propagate) merge(this.current, finished);
  }
  begin(s: Statement) {
    this.push(new Set(this.current));
    if (s.kind === "IfStatement" || s.kind === "SelonStatement")
      this.current.add("branch");
  }
  iteration() {
    this.current.add("loop");
    const owner = this.calls.at(-1);
    if (owner) this.current.add("loop:" + owner.name);
    this.iterations++;
  }
  end(returning: boolean) {
    this.pop(returning);
  }
  enter(sub: SubprogramDeclaration, params: ReadonlyMap<string, Slot>) {
    const name = sub.name.normalizedName;
    const fn = sub.kind === "FunctionDeclaration";
    const marks: Marks = new Set([
      fn ? "function" : "procedure",
      (fn ? "fn:" : "proc:") + name,
    ]);
    if (
      fn &&
      sub.kind === "FunctionDeclaration" &&
      sub.returnType.kind === "PrimitiveType" &&
      sub.returnType.name === "BOOLEEN"
    )
      marks.add("predicate:" + name);
    if (
      fn &&
      params.size === 1 &&
      [...params.values()][0]?.type.kind === "pointer"
    )
      marks.add("headOnly");
    const caller = this.calls.at(-1);
    if (caller) marks.add("call:" + caller.name + ":" + name);
    if (this.calls.some((c) => c.name === name)) {
      this.actions.add("recursion");
      marks.add("recursion");
      if (this.releases > 0) marks.add("afterRelease");
      marks.add("recursive:" + name);
      marks.add(fn ? "recursiveFunction" : "recursiveProcedure");
    } else {
      const count = (this.outerCalls.get(name) ?? 0) + 1;
      this.outerCalls.set(name, count);
      if (fn && count <= 2) marks.add("invocation:" + name + ":" + count);
    }
    const refs = new Map<Cell, number>();
    for (const group of sub.parameters)
      for (const param of group.names) {
        const cell = this.cell(params.get(param.normalizedName)!);
        if (group.byReference) refs.set(cell, refs.size + 1);
        else cell.marks = new Set(this.current);
      }

    if (!fn) merge(marks, this.current);
    this.calls.push({ name, refs });
    this.deepest = Math.max(this.deepest, this.calls.length);
    this.push(marks);
  }
  exit(result: Slot | undefined) {
    if (result) merge(this.current, this.cell(result).marks);
    this.calls.pop();
    this.pop(true);
  }
  read(location: Slot) {
    const cell = this.cell(location);
    merge(this.current, cell.marks);
    const parent = cell.parent;
    if (!parent) return;
    // A copied composite or a value parameter can carry marks on its root.
    for (let root: Cell | undefined = parent; root; root = root.parent) {
      merge(this.current, root.marks);
      if (root.slot.type.kind === "array") this.current.add("array");
    }
    const type = parent.slot.type;
    if (type.kind === "record") {
      this.current.add("record");
      if (location.type.kind === "pointer") {
        this.current.add("follow");
        this.pointerFields.add(cell.key!);
      }
    }
    if (type.kind === "primitive") this.current.add("character");
    if (type.kind === "array") {
      this.current.add("array");
      if (type.bounds?.length === 2) this.current.add("matrix");
      if (type.bounds?.[0]?.lower === 1n) this.current.add("oneBased");
      const i = Number(cell.key);
      if (!Number.isFinite(i)) return;
      this.firstProbe ??= i;
      if (this.probes.size < 32) this.probes.add(i);
      const reads = this.reads.at(-1);
      if (reads && reads.length < 4) reads.push(i);
      if (i === parent.lastWrite && parent.previousWrite === i - 1)
        parent.popping = true;
      if (
        parent.fifoHead === i &&
        parent.lastWrite !== undefined &&
        i <= parent.lastWrite
      ) {
        parent.fifoHead++;
        parent.served = (parent.served ?? 0) + 1;
        if (parent.served >= 2) this.current.add("fifo");
      }
      if (parent.lastRead !== undefined) {
        if (i === parent.lastRead - 1 && parent.popping) {
          this.current.add("lifo");
          this.actions.add("pop");
        } else if (i !== parent.lastWrite && i !== parent.lastRead)
          parent.popping = false;
      }
      parent.lastRead = i;
    }
  }
  write(
    location: Slot,
    value: RuntimeValue,
    source: Parameters<ExecutionObserver["write"]>[2],
  ) {
    const cell = this.cell(location);
    const marks = new Set(this.current);
    if (source === "input") {
      marks.add("input");
      if (
        location.type.kind === "primitive" &&
        location.type.name === "CARACTERE"
      )
        marks.add("character");
      this.inputs++;
    }
    // A Var output can be built field by field without ever reading it back.
    if (cell.parent?.slot.type.kind === "record") marks.add("record");
    if (source === "allocation") {
      marks.add("allocated");
      this.allocations++;
    }
    if (
      cell.parent?.slot.type.kind === "record" &&
      location.type.kind === "pointer" &&
      value !== null
    ) {
      this.links++;
    }
    if (cell.parent?.slot.type.kind === "array") {
      const parent = cell.parent;
      const i = Number(cell.key);
      if (Number.isFinite(i)) {
        if (parent.lastWrite !== undefined)
          parent.previousWrite = parent.lastWrite;
        parent.popping = false;
        parent.fifoHead ??= i;
        parent.lastWrite = i;
        const j = this.reads.at(-1)?.at(-1);
        if (source === "assignment" && j !== undefined && j !== i) {
          this.moves++;
          if (Math.abs(i - j) <= 40) this.actions.add("gap:" + Math.abs(i - j));
          this.actions.add(
            Math.abs(i - j) === 1 ? "adjacentMove" : "distantMove",
          );
          if (i === j + 1) marks.add("shift");
          this.lastMove = { array: parent, from: j, old: cell.value };
        } else if (
          source === "assignment" &&
          this.lastMove?.array === parent &&
          this.lastMove.from === i &&
          this.lastMove.old === value
        ) {
          this.swapPairs++;
          marks.add("swap");
          this.lastMove = undefined;
        }
      }
    }
    if (
      location.type.kind === "primitive" &&
      location.type.name === "CHAINE" &&
      typeof value === "string"
    ) {
      if (cell.lastWrite !== undefined) {
        if (value.length > cell.lastWrite) marks.add("grow");
        if (value.length < cell.lastWrite) marks.add("shrink");
      }
      cell.lastWrite = value.length;
    }
    if (cell.parent?.slot.type.kind === "array" && typeof value === "bigint")
      cell.value = value;
    cell.marks = marks;
    cell.members?.clear();
    for (let c: Cell | undefined = cell; c; c = c.parent) {
      for (const call of this.calls) {
        const ref = call.refs.get(c);
        if (ref) {
          marks.add("ref:" + call.name + ":" + ref);
          if (
            location.type.kind === "primitive" &&
            location.type.name === "BOOLEEN"
          )
            marks.add("booleanRef");
        }
      }
    }
    // Composite copies, Var arguments and pointer targets share the relevant updates.
    for (let c = cell.parent; c; c = c.parent) merge(c.marks, marks);
  }
  binary(
    op: Parameters<ExecutionObserver["binary"]>[0],
    _left: RuntimeValue,
    right: RuntimeValue,
  ) {
    this.current.add(op);
    if (op === "MOD" && [10n, 100n, 10, 100].includes(right as bigint | number))
      this.current.add("suffix:" + String(right));
    if (op === "MOD" || op === "MINUS") {
      const owner = this.calls.at(-1);
      if (owner) this.current.add("reduce:" + owner.name);
    }
    if ((op === "DIV" || op === "SLASH") && (right === 2n || right === 2))
      this.current.add("half");
    if (
      ["LESS", "LESS_EQUAL", "GREATER", "GREATER_EQUAL"].includes(op) &&
      this.current.has("array")
    ) {
      this.comparisons++;
      this.current.add("compare");
    }
  }
  builtin(name: string, args: readonly RuntimeValue[] = []) {
    this.current.add(name);
    if (name === "alea") {
      this.draws++;
      this.actions.add("random");
      // Keep a bounded summary even when a loop varies the random range.
      const bounds = String(args[0]) + "," + String(args[1]);
      if (this.drawBounds === undefined) this.drawBounds = bounds;
      else if (this.drawBounds !== bounds) this.drawBounds = "mixed";
    }
    if (name === "liberer") this.releases++;
    if (name === "pointer") this.actions.add("seek");
  }
  file(
    action: "read" | "write",
    handle: Parameters<ExecutionObserver["file"]>[1],
  ) {
    const data = handle.stream!.data;
    if (action === "write") {
      const marks = this.files.get(data) ?? new Set<string>();
      merge(marks, this.current);
      this.files.set(data, marks);
      merge(this.written, this.current);
      this.written.add("writeFile");
    } else {
      this.current.add("readFile");
      const prior = this.files.get(data);
      if (prior) {
        this.fileReads++;
        merge(this.current, prior);
        this.current.add(handle.type.elementType ? "binaryFile" : "textFile");
      }
    }
  }
  resultSlot(slot: Slot) {
    merge(this.outputMarks, this.cell(slot).marks);
  }
  invoked(argumentSizes: readonly number[]) {
    this.argumentSizes = argumentSizes;
    merge(this.outputMarks, this.written);
  }
  output() {
    merge(this.outputMarks, this.current);
  }
  summary() {
    return {
      used: [...this.outputMarks],
      argumentSizes: this.argumentSizes,
      actions: [...this.actions],
      allocations: this.allocations,
      releases: this.releases,
      links: this.links,
      pointerFields: this.pointerFields.size,
      probes: this.probes.size,
      firstProbe: this.firstProbe,
      inputs: this.inputs,
      iterations: this.iterations,
      draws: this.draws,
      drawBounds: this.drawBounds,
      depth: this.deepest,
      fileReads: this.fileReads,
      comparisons: this.comparisons,
      moves: this.moves,
      swaps: this.swapPairs,
    };
  }
}
export type Summary = ReturnType<Evidence["summary"]>;
