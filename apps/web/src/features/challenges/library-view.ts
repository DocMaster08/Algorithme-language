import { communityLink } from "./community-view.js";
import { action, requestPublication } from "./publication.js";
import { configured, user } from "../../account/client.js";
import { collectionTools } from "./collections-view.js";
import { chapters, type Track } from "../learn/basics/course.js";
import { t, local, journal } from "../learn/journal.js";
import { catalog } from "./catalog.js";
import { openImport } from "./local.js";
import {
  loadLibrary,
  searchable,
  type SavedExercise,
  type ExerciseState,
  type Match,
} from "./library.js";

const blank = () => ({ query: "", track: "", status: "", kind: "" });
let filters = blank();

function download(item: SavedExercise) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(item.definition, null, 2)], {
      type: "application/json",
    }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = item.id + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function matchLink(match: Match) {
  const link = document.createElement("a");
  link.className = "library-match";
  link.href = "#" + match.track + "/" + match.id;
  link.textContent =
    (match.id.startsWith("local.")
      ? t("Similar saved exercise", "Exercice enregistré similaire")
      : t("Similar catalog challenge", "Défi similaire du catalogue")) +
    " · " +
    local(match.title) +
    " →";
  return link;
}

export function showLibrary(
  root: HTMLElement,
  track: Track,
  tracks: Record<Track, string>,
  difficulties: string[],
  states: Record<ExerciseState, string>,
  reload: () => void,
  signal: AbortSignal,
) {
  const name = t("My exercises", "Mes exercices");
  document.title = name + " · Algorithme";
  let library;
  try {
    library = loadLibrary(catalog);
  } catch {
    root.innerHTML = `<div class="crumb-line"><a href="#${track}">← ${t("All challenges", "Tous les défis")}</a></div><h1 tabindex="-1">${name}</h1><p role="alert">${t("Browser storage is unavailable. Allow site storage to reopen your exercises.", "Stockage indisponible. Autorise le stockage du site pour retrouver tes exercices.")}</p>`;
    return;
  }
  const { sheets, items, resume } = library;
  const done = items.filter((i) => i.status === "solved").length;
  root.innerHTML = `<div class="crumb-line library-tools">
  <a href="#${track}">← ${t("All challenges", "Tous les défis")}</a>
  <div><button class="plain" id="import-local">${t("Import JSON", "Importer un JSON")}</button>
  <button class="primary" id="paste-exercise">${t("Paste exercise", "Coller un exercice")} <span>${t("AI", "IA")}</span></button></div></div>
  <header class="challenge-hero library-hero">
  <div><h1 tabindex="-1">${name}</h1>
  <p>${user ? t("Private to your account. Results stay separate from your catalog score.", "Privés dans ton compte. Les résultats restent séparés de ton score du catalogue.") : t("Saved in this browser. Local results stay separate from your catalog score.", "Enregistrés dans ce navigateur. Les résultats locaux restent séparés du score du catalogue.")}</p></div>
  <div class="score"><strong>${done} <span>/ ${items.length}</span></strong>${t("passed", "réussis")}<progress value="${done}" max="${items.length || 1}" aria-label="${t("Passed locally", "Réussis en local")}"></progress></div>
  </header>
  <section class="library-list">
  <div class="filters">
  <input type="search" id="query" aria-label="${t("Find an exercise", "Chercher un exercice")}" placeholder="${t("Search title or question…", "Rechercher un titre ou un énoncé…")}">
  <select id="track" aria-label="${t("Study level", "Cursus")}"><option value="">${t("All levels", "Tous les cursus")}</option>${Object.entries(
    tracks,
  )
    .map(([id, label]) => `<option value="${id}">${label}</option>`)
    .join("")}</select>
  <select id="status" aria-label="${t("Progress", "Progression")}"><option value="">${t("All statuses", "Tous les statuts")}</option>${Object.entries(
    states,
  )
    .map(([id, label]) => `<option value="${id}">${label}</option>`)
    .join("")}</select>
  <select id="kind" aria-label="${t("Exercise type", "Type d’exercice")}"><option value="">${t("All exercises", "Tous les exercices")}</option><option value="program">${t("Programs", "Programmes")}</option><option value="routine">${t("Routines", "Modules")}</option><option value="matches">${t("Possible duplicates", "Doublons possibles")}</option></select>
  </div>
  <div class="results-bar"><span id="count" role="status"></span><button id="clear" hidden>${t("Clear filters", "Effacer les filtres")}</button></div>
  <div id="results"></div></section>`;
  const find = (s: string) => root.querySelector<HTMLElement>(s)!;
  if (configured) {
    const tools = find(".library-tools");
    tools.append(communityLink(track));
    if (user) tools.append(communityLink(track, "requests"));
  }
  find("#import-local").onclick = () => openImport(root);
  const tools = collectionTools(
    root,
    track,
    sheets,
    () => {
      filters = blank();
      reload();
    },
    signal,
  );
  if (!items.length) {
    find(".library-list").innerHTML =
      `<div class="library-empty"><h2>${t("Save your first exercise", "Enregistre ton premier exercice")}</h2><p>${t("Paste an exercise to generate a set, or open Import JSON to try a built-in example. Each question appears here once it passes the checks.", "Colle un énoncé pour créer une série, ou choisis Importer un JSON pour essayer un exemple. Chaque question apparaît ici après validation.")}</p></div>`;
    return;
  }
  if (resume) {
    const link = document.createElement("a");
    link.className = "library-resume";
    link.href = "#" + resume.definition.track + "/" + resume.id;
    link.innerHTML = `<span>${t("Continue", "Reprendre")}</span><strong></strong><span>→</span>`;
    link.querySelector("strong")!.textContent = local(resume.definition.title);
    find(".library-hero").after(link);
  }
  function exerciseRow(item: SavedExercise) {
    const d = item.definition;
    const row = document.createElement("div");
    row.className = "library-row";
    const link = document.createElement("a");
    link.className = "challenge-row " + item.status;
    link.href = "#" + d.track + "/" + item.id;
    link.innerHTML = `<span class="row-name"><i aria-hidden="true">${item.status === "solved" ? "✓" : ""}</i><strong></strong></span><span class="row-origin"></span><span class="difficulty d${d.difficulty}">${difficulties[d.difficulty]}</span><span class="row-status">${states[item.status]}</span><span class="go" aria-hidden="true">→</span>`;
    link.querySelector("strong")!.textContent =
      (item.number ? "Q" + item.number + " · " : "") + local(d.title);
    const chapter = chapters.find(
      (c) => c.track === d.track && c.part === d.part,
    );
    link.querySelector(".row-origin")!.textContent =
      tracks[d.track] +
      " · " +
      (d.routine ? d.routine + "(…)" : t("Program", "Programme")) +
      " · " +
      (chapter ? local(chapter.title) : d.part);
    const save = document.createElement("button");
    save.className = "download-definition";
    save.title = t(
      "Download JSON with solution and tests",
      "Télécharger le JSON avec solution et tests",
    );
    save.setAttribute("aria-label", save.title + " · " + local(d.title));
    save.innerHTML =
      '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>';
    save.onclick = () => download(item);
    row.append(link, save);
    if (user) {
      const share = action(
        t("Propose", "Proposer"),
        () =>
          requestPublication(root, d, () => {
            location.hash = track + "/requests";
          }),
        "community-tool propose",
      );
      share.ariaLabel = share.textContent + " · " + local(d.title);
      row.append(share);
    }
    if (item.match) {
      row.append(matchLink(item.match));
    }
    return row;
  }
  const results = find("#results");
  function update() {
    const query = searchable(filters.query.trim());
    let count = 0;
    results.replaceChildren();
    for (const sheet of sheets) {
      const shown = sheet.items.filter(
        ({ definition: d, status, match }) =>
          (!filters.track || filters.track === d.track) &&
          (!filters.status || filters.status === status) &&
          (!filters.kind ||
            (filters.kind === "matches" ? match : filters.kind === d.mode)) &&
          searchable(
            [
              sheet.collection?.name ?? "",
              ...d.title,
              ...d.prompt,
              d.routine ?? "",
            ].join(" "),
          ).includes(query),
      );
      if (!shown.length) continue;
      count += shown.length;
      const group = document.createElement("section");
      group.className = "problem-set library-set";
      const date = sheet.created
        ? new Date(sheet.created).toLocaleString(journal.language, {
            dateStyle: "medium",
            timeStyle: "short",
          })
        : "";
      const passed = sheet.items.filter((i) => i.status === "solved").length;
      group.innerHTML = `<header><h2>${date ? t("Exercise set", "Série") + " · " + date : t("Imported exercises", "Exercices importés")}</h2><small>${passed} / ${sheet.items.length} ${t("passed", "réussis")}</small></header><div></div>`;
      tools?.(group.querySelector("header")!, sheet);
      for (const item of shown) {
        const row = exerciseRow(item);
        const needs = sheet.collection?.items.find(
          (i) => i.id === item.id,
        )?.needs;
        if (needs?.length) {
          const badge = document.createElement("small");
          badge.className = "related";
          badge.textContent =
            (item.definition.routine
              ? t("Uses ", "Utilise ")
              : t("Final · Uses ", "Final · Utilise ")) +
            needs
              .map((n) => "Q" + (sheet.items.findIndex((i) => i.id === n) + 1))
              .join(" + ");
          row.querySelector(".row-name strong")!.append(badge);
        }
        group.querySelector("div")!.append(row);
      }
      results.append(group);
    }
    find("#clear").hidden = !Object.values(filters).some(Boolean);
    find("#count").textContent =
      count + t(" of ", " sur ") + items.length + t(" exercises", " exercices");
    if (!count)
      results.textContent = t(
        "No matches. Try another search or clear the filters.",
        "Aucun résultat. Modifie ta recherche ou efface les filtres.",
      );
  }
  for (const id of Object.keys(filters) as (keyof typeof filters)[]) {
    const field = find("#" + id) as HTMLInputElement | HTMLSelectElement;
    field.value = filters[id];
    field.oninput = () => {
      filters[id] = field.value;
      update();
    };
  }
  find("#clear").onclick = () => {
    filters = blank();
    for (const id of Object.keys(filters))
      (find("#" + id) as HTMLInputElement | HTMLSelectElement).value = "";
    update();
    find("#query").focus();
  };
  update();
}
