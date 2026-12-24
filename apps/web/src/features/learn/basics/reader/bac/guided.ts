import { isMission, getMission } from "../../chapters.js";
import {
  missionView,
  missionFeedback,
  animateMove,
} from "../../mission-view.js";
import { mountStrips } from "../../bac/charts.js";
import { local, t } from "../../../journal.js";
import { fresh, type Attempt } from "../../progress.js";
import type { PageId } from "../curriculum.js";
import { esc } from "../blocks.js";

// Keep the illustrated walkthrough available independently of the graded checks.
export function guidedLab(
  id: PageId,
  root: HTMLElement,
  attempt: Attempt,
  save: () => void,
) {
  if (!isMission(id)) return;
  const mission = getMission(id);
  const state = fresh();
  state.position = Math.min(mission.moves.length, attempt.guided ?? 0);
  const box = document.createElement("details");
  box.className = "book-lab";
  box.innerHTML = `<summary>${t("Guided practice", "Exercice guidé")} · ${esc(local(mission.title))}</summary><p>${esc(local(mission.prompt))}</p>`;
  const stage = document.createElement("div");
  box.append(stage);
  root.append(box);
  const draw = () => {
    const move = mission.moves[state.position];
    stage.innerHTML = `<div class="stage">${missionView(id, state)}</div><p role="status">${esc(move ? missionFeedback(id, state) : local(mission.success))}</p><button type="button" class="light" data-action>${move ? t("Hint", "Indice") : t("Start again", "Recommencer")}</button>`;
    const input = stage.querySelector<HTMLInputElement>("#bac-answer");
    const submit = (index: number) => {
      const correct = move && index === move.answer;
      if (correct) {
        state.position++;
        delete state.mistake;
        delete state.hint;
        delete attempt.input;
        attempt.guided = state.position;
        save();
      } else state.mistake = index;
      draw();
      if (correct) animateMove(stage, id, state.position);
      const next = stage.querySelector<HTMLInputElement>("#bac-answer");
      if (next) {
        next.focus();
        if (!correct) next.select();
      }
    };
    if (input) {
      input.value = attempt.input ?? "";
      input.oninput = () => {
        attempt.input = input.value;
        save();
      };
      input.form!.onsubmit = (e) => {
        e.preventDefault();
        const value = input.value.trim();
        if (value) submit(value.toUpperCase() === move?.expected ? 0 : 1);
      };
    }
    for (const button of stage.querySelectorAll<HTMLButtonElement>(
      "[data-pick]",
    ))
      button.onclick = () => submit(Number(button.dataset.pick));
    stage.querySelector<HTMLButtonElement>("[data-action]")!.onclick = () => {
      if (!move) {
        attempt.guided = state.position = 0;
        save();
      } else state.hint = true;
      draw();
    };
    if (!move) mountStrips(stage);
  };
  box.ontoggle = () => {
    if (box.open && !stage.childElementCount) draw();
  };
}
