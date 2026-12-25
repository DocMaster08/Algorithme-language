import { mountWorkshop } from "./workshop-view.js";
import { guidedLab } from "./guided.js";
import { hasExample } from "../course-examples.js";
import { mountExample } from "../examples-view.js";
import { mountLab } from "../method-lab.js";
import { demoForm, bindDemo } from "../loops.js";
import { priceView, mountPrices } from "../price-program.js";
import { t } from "../../journal.js";
import type { Attempt } from "../progress.js";
import type { PageId } from "./curriculum.js";

export function extraPractice(
  id: PageId,
  root: HTMLElement,
  attempt: Attempt,
  signal: AbortSignal,
  save: () => void,
) {
  mountWorkshop(root, id, attempt, signal, save);
  guidedLab(id, root, attempt, save);
  const demo =
    id === "perfectTrace"
      ? "perfect"
      : id === "positiveInput"
        ? "stopTest"
        : id === "removeSpaces"
          ? "clean"
          : undefined;
  const grid =
    id === "weekTotal"
      ? "weekProgram"
      : id === "productTotal"
        ? "matrixProgram"
        : undefined;
  const name: string = id;
  const method =
    name === "sortRace" || name === "searchRace"
      ? name
      : name === "teams"
        ? "combine"
        : undefined;
  if (!demo && !grid && !method && !hasExample(name)) return;
  const box = document.createElement("details");
  box.className = "book-lab";
  box.innerHTML =
    "<summary>" +
    t("Try your own inputs", "Essaie tes propres données") +
    "</summary>";
  root.append(box);
  box.addEventListener(
    "toggle",
    () => {
      if (!box.open || box.childElementCount > 1) return;
      if (id === "seekFile") {
        const extra = document.createElement("div");
        extra.className = "method-lab";
        box.append(extra);
        const input: Attempt = { position: 0, completed: false };
        if (attempt.input !== undefined) input.example = [attempt.input];
        mountExample(extra, "positiveFile", input, signal, () => {
          attempt.input = input.example?.[0] ?? "";
          save();
        });
      }
      const lab = document.createElement("div");
      box.append(lab);
      if (demo) {
        lab.innerHTML = demoForm(demo);
        bindDemo(lab, demo, attempt, signal, save);
      } else if (grid) {
        lab.innerHTML =
          "<p>" +
          t(
            "Fill the two gaps with the cell to read and the new sum. Edit any price, then run the program.",
            "Complète les deux trous avec la case à lire et la nouvelle somme. Modifie les prix puis lance le programme.",
          ) +
          "</p>" +
          priceView(grid);
        mountPrices(lab, grid, attempt, signal, save);
      } else {
        lab.className = "method-lab";
        if (method) mountLab(lab, method, attempt, signal, save);
        else if (hasExample(name))
          mountExample(lab, name, attempt, signal, save);
      }
    },
    { signal },
  );
}
