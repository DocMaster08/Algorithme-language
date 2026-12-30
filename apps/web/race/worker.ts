import { parentPort, workerData } from "node:worker_threads";
import { judge } from "./judge.js";
judge(workerData)
  .then((result) => parentPort!.postMessage(result))
  .catch(() => parentPort!.postMessage({ verdict: "fault" }));
