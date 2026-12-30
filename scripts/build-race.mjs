import { build } from "esbuild";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../apps/web/race/", import.meta.url));
const options = {
  absWorkingDir: root,
  platform: "node",
  target: "node22",
  bundle: true,
  logLevel: "warning",
};
const worker = await build({
  ...options,
  entryPoints: ["worker.ts"],
  format: "cjs",
  write: false,
  minify: true,
});
await mkdir(root + "dist", { recursive: true });
await writeFile(
  root + "dist/worker-source.js",
  "export const workerSource=" +
    JSON.stringify(worker.outputFiles[0].text) +
    ";\n",
);
await writeFile(
  root + "dist/worker-source.d.ts",
  "export declare const workerSource:string;\n",
);
await build({
  ...options,
  entryPoints: ["service.ts"],
  format: "esm",
  outfile: "dist/service.js",
});
