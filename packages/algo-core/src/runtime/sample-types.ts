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
  list?: { next: string; previous?: string; value?: string };
  file?: "text" | "data";
  unsigned?: boolean;
  maxLength?: number;
  bounds: { lower: string; upper: string }[];
}
// A single self-link is unambiguous. With two, require directional names
// so trees and other recursive records keep their named-field layout.
function direction(name: string) {
  const key = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\p{M}_]/gu, "");
  if (
    /^(suiv|suivt|suivant|suivante|svt|succ|successeur|next|nxt|forward|s)$/.test(
      key,
    )
  )
    return "next";
  if (
    /^(prec|preced|precedent|precedente|pred|predecesseur|prev|previous|back|backward|p)$/.test(
      key,
    )
  )
    return "previous";
}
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
  if (links.length < 1 || links.length > 2 || fields.length === links.length)
    return;
  const link =
    links.length === 1
      ? links[0]
      : links.find((f) => direction(f.name) === "next");
  const previous =
    links.length === 2
      ? links.find((f) => direction(f.name) === "previous")
      : undefined;
  if (!link || (links.length === 2 && !previous)) return;
  const payload = fields.filter((f) => f !== link && f !== previous);
  const record: RecordAlgoType = {
    ...node,
    fields: new Map(payload.map((f) => [f.normalizedName, f])),
  };
  return {
    node,
    link,
    previous,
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
            ...(list.previous ? { previous: list.previous.name } : {}),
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
