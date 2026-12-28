import { splitDeclarations } from "@algo/core";
import { version, type Topic } from "./connections.js";
import { experiments } from "../playground/experiments.js";
import { traceButton } from "../playground/launch.js";
import { local, t } from "./journal.js";

export function demoRequest(topic: Topic) {
  const demo = experiments[topic.experiment];
  return programRequest(
    version(topic) === "V1" ? (demo.schoolSource ?? demo.source) : demo.source,
    demo.input,
    version(topic) === "V1",
  );
}
export function programRequest(source: string, input: string, school: boolean) {
  if (!school) return { source, input };
  const split = splitDeclarations(source);
  return { source: split.source, input, declarations: split.rows };
}
export function predictionDemo(topic: Topic, signal?: AbortSignal) {
  const demo = experiments[topic.experiment];
  const row = document.createElement("div");
  row.className = "xray-demo";
  const task = document.createElement("span");
  task.textContent = local(demo.title) + " · " + local(demo.task);
  row.append(
    traceButton(
      () => demoRequest(topic),
      { predict: true, ...(signal ? { signal } : {}) },
      t("Predict in X-Ray", "Prédire dans X-Ray"),
    ),
    task,
  );
  return row;
}
