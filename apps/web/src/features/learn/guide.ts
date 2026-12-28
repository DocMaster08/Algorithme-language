import "./guide.css";
import { traceButton } from "../playground/launch.js";
import { splitDeclarations } from "@algo/core";
import {
  currentEdition,
  selectEdition,
  declarationTables,
} from "../declarations.js";
import { examples } from "./library.js";
import { local, t, journal } from "./journal.js";
import { runCase } from "./assessment.js";
import { describeRunFailure, editorText } from "../../editor/text.js";

export function openGuide(edition?: "school" | "university") {
  const dialog = document.querySelector<HTMLDialogElement>("#guide")!;
  dialog.innerHTML = `<div class="guide-head"><h2 id="guide-title">${t("Algorithme guide", "Guide Algorithme")}</h2><button class="plain" id="close" aria-label="${t("Close", "Fermer")}">×</button></div>
 <div class="guide-edition"></div>
 <input type="search" autofocus placeholder="${t("Search syntax or keywords", "Chercher une notion ou un mot-clé")}" aria-label="${t("Search syntax", "Rechercher une syntaxe")}">
 <div id="chapters"></div><article></article>`;
  const playground = !!document.querySelector("#playground-workspace");
  const article = dialog.querySelector("article")!;
  const field = dialog.querySelector("input")!;
  const chapters = dialog.querySelector("#chapters")!;
  let active = 0;
  let controller: AbortController | undefined;
  function show() {
    const school = (edition ?? currentEdition()) === "school";
    const version = dialog.querySelector<HTMLElement>(".guide-edition")!;
    version.textContent = school
      ? "V1 · Lycée · TDO / TDNT"
      : "V2 · Faculté · type / var";
    if (!playground && !edition) {
      version.innerHTML = `<button class="plain" aria-pressed="${school}">V1 · Lycée</button><button class="plain" aria-pressed="${!school}">V2 · Faculté</button>`;
      version.querySelectorAll("button").forEach(
        (b, i) =>
          (b.onclick = () => {
            selectEdition(i ? "university" : "school");
            show();
            version.querySelectorAll("button")[i]?.focus();
          }),
      );
    }
    controller?.abort();
    const normalize = (s: string) =>
      s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const query = normalize(field.value.trim());
    const matches = examples.filter((e) =>
      normalize(
        [
          ...e.title,
          ...(school ? (e.schoolNote ?? e.note) : e.note),
          school ? (e.schoolSource ?? e.source) : e.source,
        ].join(" "),
      ).includes(query),
    );
    chapters.replaceChildren();
    if (!matches.length) {
      article.setAttribute("role", "status");
      article.textContent = t("No matching examples.", "Aucun exemple trouvé.");
      return;
    }
    article.removeAttribute("role");
    if (!matches.includes(examples[active]!))
      active = examples.indexOf(matches[0]!);
    for (const e of matches) {
      const button = document.createElement("button");
      button.className = "plain";
      button.textContent = local(e.title);
      button.setAttribute("aria-pressed", String(examples[active] === e));
      button.onclick = () => {
        active = examples.indexOf(e);
        show();
        article.querySelector("h3")!.focus();
      };
      chapters.append(button);
    }
    const example = examples[active]!;
    article.innerHTML = `<h3 tabindex="-1">${active + 1}. ${local(example.title)}</h3><p>${local(school ? (example.schoolNote ?? example.note) : example.note)}</p><div class="sample-tables"></div>
   <textarea id="demo" aria-label="${t("Sample program", "Exemple de programme")}" spellcheck="false" autocapitalize="off" wrap="off"></textarea>
   <label>${t("Input · one value per line", "Entrée · une valeur par ligne")}<textarea id="sample-input" rows="2"></textarea></label>
   <div class="actions"><button class="primary" id="run-sample">${t("Run example", "Exécuter l’exemple")}</button>
   <button id="next-example">${t("Next example", "Exemple suivant")} →</button></div>
   <pre role="status"></pre>`;
    const source = article.querySelector<HTMLTextAreaElement>("#demo")!;
    const input = article.querySelector<HTMLTextAreaElement>("#sample-input")!;
    const split = school
      ? splitDeclarations(example.schoolSource ?? example.source)
      : undefined;
    source.value = split?.source ?? example.source;
    const tables = split
      ? declarationTables(
          article.querySelector(".sample-tables")!,
          split.rows,
          source.value,
          invalidate,
          journal.language === "fr",
        )
      : undefined;
    function invalidate() {
      controller?.abort();
      tables?.mark();
      article.querySelector("pre")!.textContent = "";
    }
    source.oninput = () => {
      invalidate();
      tables?.update(source.value);
    };
    input.oninput = invalidate;
    input.value = example.input ?? "";
    const run = article.querySelector<HTMLButtonElement>("#run-sample")!;
    const next = article.querySelector<HTMLButtonElement>("#next-example")!;
    run.after(
      traceButton(
        () => ({
          source: source.value,
          input: input.value,
          ...(split ? { declarations: split.rows } : {}),
        }),
        { markRow: (row) => tables?.mark(row) },
      ),
    );
    next.hidden = matches.at(-1) === example;
    next.onclick = () => {
      active = examples.indexOf(matches[matches.indexOf(example) + 1]!);
      show();
      article.querySelector("h3")!.focus();
    };
    run.onclick = async () => {
      const output = article.querySelector("pre")!;
      controller = new AbortController();
      run.disabled = true;
      output.textContent = editorText[journal.language].runningOutput;
      try {
        const checked = await runCase(
          {
            source: source.value,
            input: input.value,
            ...(split ? { declarations: split.rows } : {}),
          },
          controller.signal,
        );
        tables?.mark(
          checked?.result.kind === "diagnostic"
            ? checked.result.row
            : undefined,
        );
        if (checked)
          output.textContent =
            checked.result.kind === "done"
              ? checked.output.slice(0, 2000) ||
                editorText[journal.language].noOutput
              : describeRunFailure(checked.result, journal.language);
      } catch {
        output.textContent = editorText[journal.language].workerError;
      } finally {
        run.disabled = false;
      }
    };
  }
  field.oninput = show;
  dialog.querySelector<HTMLButtonElement>("#close")!.onclick = () =>
    dialog.close();
  dialog.onclose = () => controller?.abort();
  show();
  if (!dialog.open) dialog.showModal();
}
