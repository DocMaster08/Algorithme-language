import {
  challengeSchema,
  MAX_JSON_BYTES,
  type PreparedChallenge,
} from "@algo/challenge-engine";
import { runCase } from "../learn/assessment.js";
import { describeOutcome } from "../../execution/outcome.js";
import { localId, savedState } from "./progress.js";
import { t, local, journal } from "../learn/journal.js";
import type { Challenge } from "./model.js";
import larger from "../../../../../examples/challenges/larger.json?raw";
import triangular from "../../../../../examples/challenges/triangular.json?raw";
import raise from "../../../../../examples/challenges/raise-values.json?raw";

const prefix = "algo.private.definitions.v1.";
const loaded = new Map<string, PreparedChallenge>();

function asChallenge(prepared: PreparedChallenge): Challenge {
  const d = prepared.definition;
  return {
    id: localId(d),
    track: d.track,
    part: d.part,
    difficulty: d.difficulty,
    origin: "",
    title: d.title,
    prompt: d.prompt,
    explanation: d.explanation,
    solution: d.solution,
    cases: prepared.tests.map((c) => [
      c.input,
      describeOutcome(c.expected, journal.language === "fr"),
    ]),
    localExercise: prepared,
  };
}
export function storeLocal(p: Challenge) {
  const encoded = JSON.stringify(p.localExercise!.definition);
  const key = prefix + p.id;
  const old = localStorage.getItem(key);
  if (old !== null && old !== encoded)
    throw Error(
      t(
        "This ID and revision already exist. Increase the revision to preserve both drafts.",
        "Cet identifiant et cette version existent déjà. Augmente la version pour conserver les deux brouillons.",
      ),
    );
  if (old === null) localStorage.setItem(key, encoded);
  loaded.set(p.id, p.localExercise!);
}
export async function validate(definition: unknown, signal: AbortSignal) {
  const trial = await runCase({ definition, source: "", input: "" }, signal);
  if (!trial || signal.aborted) return;
  const r = trial.result;
  if (r.kind === "error") throw Error(r.message);
  if (r.kind !== "done" || !r.prepared)
    throw Error(t("Invalid definition.", "Définition invalide."));
  return asChallenge(r.prepared);
}
export async function restoreLocal(id: string, signal: AbortSignal) {
  const cached = loaded.get(id);
  if (cached) return asChallenge(cached);
  const saved = localStorage.getItem(prefix + id);
  if (!saved)
    throw Error(
      t(
        "This exercise is only available in its original browser.",
        "Cet exercice est disponible uniquement dans son navigateur d’origine.",
      ),
    );
  const challenge = await validate(JSON.parse(saved), signal);
  if (challenge && challenge.id === id) {
    loaded.set(id, challenge.localExercise!);
    return challenge;
  }
}
export function openLocal(root: HTMLElement) {
  const dialog = document.createElement("dialog");
  dialog.className = "local-import";
  dialog.setAttribute("aria-labelledby", "local-title");
  dialog.innerHTML = `<header><h2 id="local-title">${t("Local exercises", "Exercices locaux")}</h2><button aria-label="${t("Close", "Fermer")}" class="close">×</button></header>
 <p>${t("Saved in this browser only. Local checks are experimental and separate from your catalog score.", "Enregistrés dans ce navigateur uniquement. Les tests locaux sont expérimentaux et indépendants du score du catalogue.")}</p>
 <nav class="saved-local"></nav>
 <h3>${t("Try an example", "Essayer un exemple")}</h3><div class="templates"></div>
 <h3><label for="local-json">${t("Import a JSON challenge", "Importer un défi JSON")}</label></h3>
 <textarea id="local-json" rows="6" spellcheck="false" placeholder="${t("Paste a definition here…", "Colle une définition ici…")}"></textarea>
 <p role="status"></p>
 <footer><button class="plain choose-file">${t("Open file", "Ouvrir un fichier")}</button><input id="local-file" type="file" accept=".json,application/json" hidden>
 <button class="primary validate">${t("Check and open", "Vérifier et ouvrir")}</button></footer>`;
  root.append(dialog);
  const status = dialog.querySelector<HTMLElement>("[role=status]")!;
  const json = dialog.querySelector("textarea")!;
  const submit = dialog.querySelector<HTMLButtonElement>(".validate")!;
  const file = dialog.querySelector<HTMLInputElement>("input")!;
  const controller = new AbortController();
  dialog.onclose = () => {
    controller.abort();
    dialog.remove();
  };
  dialog.querySelector<HTMLButtonElement>(".close")!.onclick = () =>
    dialog.close();
  try {
    const links = new Map<string, HTMLAnchorElement>();
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      try {
        const parsed = challengeSchema.safeParse(
          JSON.parse(localStorage.getItem(key)!),
        );
        if (!parsed.success || prefix + localId(parsed.data) !== key) continue;
        const a = document.createElement("a");
        a.href = "#" + parsed.data.track + "/" + localId(parsed.data);
        const label = {
          new: t("New", "Nouveau"),
          started: t("In progress", "En cours"),
          viewed: t("Solution viewed", "Solution vue"),
          solved: t("Passed locally", "Réussi en local"),
        };
        const batch = /^ai-(\d{13})-\d+-\d+-q(\d+)$/.exec(parsed.data.id);
        a.textContent =
          (batch ? "Q" + batch[2] + " · " : "") +
          local(parsed.data.title) +
          (batch
            ? " · " + (parsed.data.track === "fac" ? "V2" : "V1")
            : " · v" + parsed.data.revision) +
          " · " +
          label[savedState(localId(parsed.data))] +
          " →";
        a.onclick = () => dialog.close();
        links.set(parsed.data.id + "." + parsed.data.revision, a);
      } catch {
        /* Skip corrupt entries without touching other drafts. */
      }
    }
    const nav = dialog.querySelector("nav")!;
    let group = "";
    for (const [id, link] of [...links].sort(([a], [b]) => {
      const time = (s: string) => Number(/^ai-(\d{13})-/.exec(s)?.[1] ?? 0);
      return time(b) - time(a) || a.localeCompare(b, "en", { numeric: true });
    })) {
      const batch = /^(ai-(\d{13})-\d+-\d+)-q\d+\./.exec(id);
      if (batch && batch[1] !== group) {
        group = batch[1]!;
        const heading = document.createElement("strong");
        heading.textContent =
          t("AI exercise", "Exercice IA") +
          " · " +
          new Date(Number(batch[2])).toLocaleString(journal.language, {
            dateStyle: "short",
            timeStyle: "short",
          });
        nav.append(heading);
      }
      if (!batch && group) {
        const heading = document.createElement("strong");
        heading.textContent = t("Other exercises", "Autres exercices");
        nav.append(heading);
        group = "";
      }
      nav.append(link);
    }
  } catch {
    status.textContent = t("Storage unavailable.", "Stockage indisponible.");
  }
  function error(e: unknown) {
    status.textContent = e instanceof Error ? e.message : String(e);
  }
  async function open(text: string) {
    if (submit.disabled) return;
    submit.disabled = file.disabled = json.disabled = true;
    status.textContent = t(
      "Checking the reference solution and tests…",
      "Vérification de la solution et des tests…",
    );
    try {
      if (new Blob([text]).size > MAX_JSON_BYTES)
        throw Error(
          t(
            "File too large (128 KB max).",
            "Fichier trop volumineux (128 Ko maximum).",
          ),
        );
      const p = await validate(JSON.parse(text), controller.signal);
      if (!p || controller.signal.aborted) return;
      storeLocal(p);
      dialog.close();
      location.hash = p.track + "/" + p.id;
    } catch (e) {
      error(e);
    } finally {
      submit.disabled = file.disabled = json.disabled = false;
    }
  }
  dialog.querySelector<HTMLButtonElement>(".choose-file")!.onclick = () =>
    file.click();
  file.onchange = async () => {
    const selected = file.files?.[0];
    file.value = "";
    if (!selected) return;
    try {
      if (selected.size > MAX_JSON_BYTES)
        throw Error(
          t(
            "File too large (128 KB max).",
            "Fichier trop volumineux (128 Ko maximum).",
          ),
        );
      json.value = await selected.text();
      status.textContent = "";
    } catch (e) {
      error(e);
    }
  };
  for (const [label, example] of [
    [t("V1 · Program", "V1 · Programme"), larger],
    [t("V1 · Recursion", "V1 · Récursivité"), triangular],
    [t("V2 · Var array", "V2 · Tableau Var"), raise],
  ] as const) {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = () => open(example);
    dialog.querySelector(".templates")!.append(button);
  }
  submit.onclick = () => open(json.value);
  dialog.showModal();
}
