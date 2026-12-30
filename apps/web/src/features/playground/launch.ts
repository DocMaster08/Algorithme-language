import type { RunRequest } from "../../execution/protocol.js";
import { t } from "../learn/journal.js";
import "./launch.css";

export type LaunchOptions = {
  signal?: AbortSignal;
  predict?: boolean;
  startLine?: number;
  predictOutput?: number;
  onClose?: () => void;
  repair?: () => string;
  repairDeclarations?: RunRequest["declarations"];
  markRow?: (row: number) => void;
};
// Capture the draft at activation, before loading the debugger. No grading or
// persistence callback is shared with the paused interpreter.
export function traceButton(
  request: () => RunRequest | undefined,
  options: LaunchOptions = {},
  label = t("Trace in X-Ray", "Suivre dans X-Ray"),
) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "xray-launch";
  button.textContent = label;
  button.setAttribute("aria-haspopup", "dialog");
  button.onclick = async () => {
    if (options.signal?.aborted || button.hasAttribute("aria-busy")) return;
    button.setAttribute("aria-busy", "true");
    try {
      const draft = request();
      if (!draft) return;
      const copy = structuredClone(draft);
      const repair = options.repair?.();
      const { visualize } = await import("./xray.js");
      if (
        button.isConnected &&
        !options.signal?.aborted &&
        !document.querySelector(".xray[open]")
      ) {
        button.focus({ preventScroll: true });
        visualize(copy, options.markRow ?? (() => {}), {
          ...options,
          ...(repair !== undefined ? { repair: () => repair } : {}),
        });
      }
    } catch {
      const error = document.createElement("span");
      error.role = "alert";
      error.textContent = t(
        "Could not open X-Ray. Try again.",
        "X-Ray indisponible. Réessaie.",
      );
      button.after(error);
      button.addEventListener("click", () => error.remove(), { once: true });
    } finally {
      button.removeAttribute("aria-busy");
    }
  };
  return button;
}
