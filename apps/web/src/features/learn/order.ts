import { t } from "./journal.js";

// Let learners try an order and inspect the first iteration before writing the loop.
export function orderExample(host: HTMLElement, lines: string[]) {
  host.innerHTML = `<div class="order"><h3>${t("Build one iteration", "Construisez une itération")}</h3>
  <p>${t("Start at x = 48, y = 18. Choose the three lines in execution order to reach x = 18, y = 12.", "Partez de x = 48, y = 18. Choisissez les trois lignes dans l’ordre d’exécution pour obtenir x = 18, y = 12.")}</p>
  <div class="blocks"></div><ol></ol><div role="status"></div>
  <button class="plain" id="undo">${t("Undo last line", "Annuler la dernière ligne")}</button></div>`;
  const choices = ["y <- r", "r <- x mod y", "x <- y"];
  const undo = host.querySelector<HTMLButtonElement>("#undo")!;
  for (const line of choices) {
    const button = document.createElement("button");
    button.textContent = line;
    button.onclick = () => {
      lines.push(line);
      draw();
    };
    host.querySelector(".blocks")!.append(button);
  }
  function draw() {
    undo.disabled = lines.length === 0;
    for (const button of host.querySelectorAll<HTMLButtonElement>(
      ".blocks button",
    ))
      button.disabled = lines.includes(button.textContent!);
    const result = host.querySelector<HTMLElement>("[role=status]")!;
    const list = host.querySelector("ol")!;
    list.replaceChildren();
    result.textContent = "";
    let x = 48,
      y = 18,
      r: number | undefined;
    for (const line of lines) {
      const li = document.createElement("li");
      list.append(li);
      li.textContent = line;
      if (line === "r <- x mod y") r = x % y;
      if (line === "x <- y") x = y;
      if (line === "y <- r") {
        if (r === undefined) {
          result.textContent = t(
            "r has no value yet. Compute it before reading it.",
            "r est encore vide. Calculez-le avant de le lire.",
          );
          return;
        }
        y = r;
      }
      li.textContent += `  →  x=${x}  y=${y}  r=${r ?? "?"}`;
    }
    if (lines.length === 3)
      result.textContent =
        x === 18 && y === 12
          ? t(
              "Correct. The remainder survived both updates.",
              "Bravo. Le reste a été conservé pendant les deux affectations.",
            )
          : t(
              "The first number changed too early. Try saving the remainder first.",
              "Le premier nombre a changé trop tôt. Essayez de conserver le reste en premier.",
            );
  }
  undo.onclick = () => {
    lines.pop();
    draw();
  };
  draw();
}
