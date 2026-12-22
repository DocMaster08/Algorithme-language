// Emit a data-only migration when the built-in challenge bank changes.
import { createHash } from "node:crypto";
import { catalog } from "../apps/web/src/features/challenges/catalog.js";

const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const key = (s: string) =>
  digest(
    s
      .normalize("NFD")
      .replace(/[\u0300\u0301\u0302\u0303\u0308\u0327]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim(),
  );
export function catalogKeys() {
  const values = catalog.map((item) => {
    if (!/^[\w-]+$/.test(item.id)) throw Error("Unexpected catalog ID");
    const fields = [
      item.track,
      item.id,
      ...item.prompt.map(key),
      digest(item.solution.replace(/\r\n?/g, "\n").trim()),
    ];
    return "  ('" + fields.join("','") + "')";
  });
  return (
    "insert into algo_private.catalog_keys(track,target,en,fr,code) values\n" +
    values.join(",\n") +
    "\non conflict(track,target) do update set en=excluded.en,fr=excluded.fr,code=excluded.code;"
  );
}
if (process.argv[1]?.endsWith("catalog-keys.ts")) console.log(catalogKeys());
