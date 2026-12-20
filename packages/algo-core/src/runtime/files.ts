import { RuntimeError } from "../diagnostics/runtime-error.js";
import type { SourceSpan } from "../frontend/token.js";
import { areEquivalentTypes, type FileAlgoType } from "../semantics/types.js";
import { storeValue, type Value } from "./values.js";

interface Contents {
  type: FileAlgoType;
  text: string;
  records: Value[];
}
export interface FileHandle {
  kind: "file";
  type: FileAlgoType;
  stream?: { data: Contents; cursor: number; mode: string };
}

// A separate virtual filesystem per execution. Paths are opaque names.
export class Files {
  private entries = new Map<string, Contents>();
  // Routine fixtures live in this execution's virtual filesystem, including
  // after the learner closes or reopens a handle.
  seed(
    path: string,
    type: FileAlgoType,
    text: string,
    records: Value[],
    span: SourceSpan,
  ) {
    if (!path.trim() || this.entries.has(path))
      throw new RuntimeError(
        "Give each sample file a distinct, nonempty name.",
        span,
      );
    this.entries.set(path, { type, text, records });
  }
  contents() {
    return this.entries.entries();
  }
  open(path: string, file: FileHandle, mode: string, span: SourceSpan) {
    if (file.stream)
      throw new RuntimeError("Close the file before reopening it.", span);
    const binary = file.type.elementType !== null;
    if (!(binary ? ["rb", "wb", "ab"] : ["r", "w", "a"]).includes(mode))
      throw new RuntimeError(
        binary
          ? "Use rb, wb or ab for a data file."
          : "Use r, w or a for a text file.",
        span,
      );
    let data = this.entries.get(path);
    if (!data && mode.startsWith("r"))
      throw new RuntimeError(
        `File '${path}' does not exist. Write it first in this run.`,
        span,
      );
    if (!data || mode.startsWith("w")) {
      data = { type: file.type, text: "", records: [] };
      this.entries.set(path, data);
    }
    if (!areEquivalentTypes(data.type, file.type))
      throw new RuntimeError("File type does not match its contents.", span);
    file.stream = { data, cursor: 0, mode };
  }
  close(file: FileHandle, span: SourceSpan) {
    if (!file.stream) throw new RuntimeError("File is already closed.", span);
    delete file.stream;
  }
  private stream(file: FileHandle, reading: boolean, span: SourceSpan) {
    if (!file.stream)
      throw new RuntimeError("Use Ouvrir before accessing this file.", span);
    if (file.stream.mode.startsWith("r") !== reading)
      throw new RuntimeError(
        reading ? "Open this file for reading." : "Open this file for writing.",
        span,
      );
    return file.stream;
  }
  size(file: FileHandle, span: SourceSpan) {
    if (!file.stream)
      throw new RuntimeError("Use Ouvrir before accessing this file.", span);
    return BigInt(file.stream.data.records.length);
  }
  seek(file: FileHandle, position: bigint, span: SourceSpan) {
    const stream = this.stream(file, true, span);
    const size = stream.data.records.length;
    // The position just after the last record is a valid end-of-file cursor.
    if (position < 0n || position > size)
      throw new RuntimeError(
        `Pointer expects a position from 0 to ${size}.`,
        span,
      );
    stream.cursor = Number(position);
  }
  end(file: FileHandle, span: SourceSpan) {
    const { cursor, data } = this.stream(file, true, span);
    return (
      cursor >= (file.type.elementType ? data.records.length : data.text.length)
    );
  }
  read(file: FileHandle, line: boolean, span: SourceSpan): Value {
    const stream = this.stream(file, true, span);
    const { data, cursor } = stream;
    if (file.type.elementType) {
      if (this.end(file, span))
        throw new RuntimeError(
          "End of file. Test Fin_fichier before Lire.",
          span,
        );
      return storeValue(
        data.records[stream.cursor++]!,
        file.type.elementType,
        span,
      );
    }
    const next = line ? data.text.indexOf("\n", cursor) : -1;
    stream.cursor = next < 0 ? data.text.length : next + 1;
    return next < 0
      ? data.text.slice(cursor)
      : data.text.slice(cursor, next).replace(/\r$/, "");
  }
  write(file: FileHandle, value: Value, line: boolean, span: SourceSpan) {
    const { data } = this.stream(file, false, span);
    if (file.type.elementType)
      data.records.push(storeValue(value, file.type.elementType, span));
    else data.text += String(value) + (line ? "\n" : "");
  }
}
