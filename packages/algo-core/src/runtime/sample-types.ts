import {
  typeName,
  type AlgoType,
  type PointerAlgoType,
  type PrimitiveTypeName,
  type RecordAlgoType,
} from "../semantics/types.js";
export const MAX_SAMPLE_CELLS = 4096;
export interface ParameterInfo {
  name: string;
  byReference: boolean;
  type: string;
  primitive?: PrimitiveTypeName;
  members?: ParameterInfo[];
  item?: ParameterInfo;
  pointer?: boolean;
  nilOnly?: boolean;
  target?: ParameterInfo;
  dynamic?: boolean;
  list?: { next: string; value?: string };
  file?: "text" | "data";
  unsigned?: boolean;
  maxLength?: number;
  bounds: { lower: string; upper: string }[];
}
// A list is identified by its type, independent of the French or English field names.
export function listLayout(pointer: PointerAlgoType) {
  const node = pointer.target;
  if (node.kind !== "record") return;
  const fields = [...node.fields.values()];
  const links = fields.filter(
    (f) =>
      f.type.kind === "pointer" &&
      f.type.target.kind === "record" &&
      f.type.target.declarationId === node.declarationId,
  );
  if (links.length !== 1 || fields.length < 2) return;
  const link = links[0]!;
  const payload = fields.filter((f) => f !== link);
  const record: RecordAlgoType = {
    ...node,
    fields: new Map(payload.map((f) => [f.normalizedName, f])),
  };
  return {
    node,
    link,
    record,
    single: payload.length === 1 ? payload[0] : undefined,
  };
}

const variableBounds = [{ lower: "1", upper: String(MAX_SAMPLE_CELLS) }];
type Layout = Omit<ParameterInfo, "name" | "byReference">;
export function describe(type: AlgoType, ancestors: AlgoType[] = []): Layout {
  const base: Layout = { type: typeName(type), bounds: [] };
  const path = [...ancestors, type];
  const child = (t: AlgoType, name: string): ParameterInfo => ({
    name,
    byReference: false,
    ...describe(t, path),
  });
  const collection = (
    element: AlgoType,
    bounds: ParameterInfo["bounds"],
  ): Layout => ({
    ...base,
    bounds,
    ...(element.kind === "primitive"
      ? primitive(element)
      : { item: child(element, "Item") }),
  });
  function primitive(t: Extract<AlgoType, { kind: "primitive" }>) {
    return {
      primitive: t.name,
      unsigned: !!t.unsigned,
      ...(t.maxLength !== undefined ? { maxLength: Number(t.maxLength) } : {}),
    };
  }
  switch (type.kind) {
    case "primitive":
      return { ...base, ...primitive(type) };
    case "record":
      return {
        ...base,
        members: [...type.fields.values()].map((f) => child(f.type, f.name)),
      };
    case "pointer": {
      if (ancestors.includes(type) || ancestors.includes(type.target))
        return { ...base, pointer: true, nilOnly: true };
      const list = listLayout(type);
      if (list)
        return {
          ...collection(list.single?.type ?? list.record, variableBounds),
          list: {
            next: list.link.name,
            ...(list.single ? { value: list.single.name } : {}),
          },
        };
      if (type.target.kind === "pointer")
        return { ...base, pointer: true, target: child(type.target, "Target") };
      return { ...describe(type.target, path), type: base.type, pointer: true };
    }
    case "array":
      return type.bounds
        ? collection(
            type.elementType,
            type.bounds.map((b) => ({
              lower: String(b.lower),
              upper: String(b.upper),
            })),
          )
        : { ...collection(type.elementType, variableBounds), dynamic: true };
    case "file":
      return type.elementType
        ? {
            ...collection(type.elementType, [
              { lower: "0", upper: String(MAX_SAMPLE_CELLS - 1) },
            ]),
            file: "data",
          }
        : { ...base, file: "text" };
    case "nil":
      return base;
  }
}
