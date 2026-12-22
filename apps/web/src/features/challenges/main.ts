import { configured, user } from "../../account/client.js";
import { communityLink, sections, showCommunity } from "./community-view.js";
import { isPublic, openPublic } from "./community-api.js";
import { action, reportChallenge, requestPublication } from "./publication.js";
import { startLibrary } from "./storage.js";
import { mountNavigation } from "../learn/navigation.js";
import { t, local } from "../learn/journal.js";
import { chapters, type Track } from "../learn/basics/course.js";
import { restoreLocal } from "./local.js";
import { showLibrary } from "./library-view.js";
import { rememberOpened, searchable } from "./library.js";
import { catalog } from "./catalog.js";
import { entry, state } from "./progress.js";
import type { Challenge } from "./model.js";
import { problem } from "./problem.js";
import "../learn/basics/basics.css";
import "../learn/basics/conditions.css";
import "../learn/basics/loops.css";
import "./style.css";
import "./community.css";

const root = document.querySelector<HTMLElement>("#app")!;
const tracks = { course: "3ème SI", bac: "4ème SI · Bac", fac: "Faculté · V2" };
const key = "algo.challenges.track";
let track: Track = "fac";
let controller: AbortController | undefined;

function readTrack(value: string | null | undefined): Track | undefined {
  if (value === "bac" || value === "course" || value === "fac") return value;
}
try {
  track = readTrack(localStorage.getItem(key)) ?? track;
} catch {}
const name = () => t("Challenges", "Défis");
const difficulties = () => [
  t("All difficulties", "Tous les niveaux"),
  t("Easy", "Facile"),
  t("Medium", "Moyen"),
  t("Hard", "Difficile"),
];
const states = () => ({
  new: t("Not started", "À faire"),
  started: t("In progress", "En cours"),
  viewed: t("Solution viewed", "Solution vue"),
  solved: t("Solved", "Résolu"),
});

function origin(p: Challenge) {
  if (p.url)
    return p.origin
      .replace(" P · ", t(" Main · Ex. ", " Principale · Ex. "))
      .replace(" C · ", t(" Resit · Ex. ", " Contrôle · Ex. "));
  return (
    p.origin
      .replace("Listes", t("Lists", "Listes"))
      .replace("Piles", t("Stacks", "Piles")) || t("Original", "Inédit")
  );
}
function badge(p: Challenge) {
  return `<span class="difficulty d${p.difficulty}"><svg width="15" height="14" viewBox="0 0 15 14" aria-hidden="true"><path d="M2 13V9M7 13V5M12 13V1"/></svg>${difficulties()[p.difficulty]}</span>`;
}

function row(p: Challenge) {
  const status = state(entry(p));
  return `<a class="challenge-row ${status}" href="#${track}/${p.id}">
 <span class="row-name"><i aria-hidden="true">${status === "solved" ? "✓" : ""}</i><strong>${local(p.title)}</strong></span>
 <span class="row-origin">${origin(p)}</span>${badge(p)}
 <span class="row-status">${states()[status]}</span><span class="go" aria-hidden="true">→</span></a>`;
}
const blank = () => ({ query: "", chapter: "", difficulty: "", progress: "" });
let filters = blank();
function bindPaste() {
  root.querySelector<HTMLButtonElement>("#paste-exercise")!.onclick = async (
    event,
  ) => {
    const button = event.currentTarget as HTMLButtonElement;
    button.disabled = true;
    try {
      const { openAssistant } = await import("./assistant.js");
      if (button.isConnected) {
        const dialog = openAssistant(root, track);
        dialog.addEventListener(
          "close",
          () => {
            if (
              button.isConnected &&
              location.hash === "#" + track + "/library"
            )
              render();
          },
          { once: true },
        );
      }
    } finally {
      button.disabled = false;
    }
  };
}
function listing() {
  const list = catalog.filter((p) => p.track === track);
  const groups = chapters.filter((c) => c.track === track);
  const done = list.filter((p) => entry(p).completed).length;
  document.title = name() + " · " + tracks[track] + " · Algorithme";
  root.innerHTML = `<header class="challenge-hero">
 <div><h1 tabindex="-1">${name()}</h1>
 <p>${t("Choose a challenge. Your solution needs to pass both the output and method checks.", "Choisis un défi. Ta solution doit respecter les résultats attendus et la méthode demandée.")}</p></div>
 <div class="score"><strong>${done} <span>/ ${list.length}</span></strong> ${t("solved", "résolus")}
 <progress value="${done}" max="${list.length}" aria-label="${t("Solved", "Résolus")}"></progress></div></header>
 <nav class="tracks" aria-label="${t("Study level", "Cursus")}">${Object.entries(
   tracks,
 )
   .map(
     ([id, label]) =>
       `<a ${id === track ? 'aria-current="page"' : ""} href="#${id}">${label} <span>${catalog.filter((p) => p.track === id).length}</span></a>`,
   )
   .join("")}</nav>
 <div class="filters">
 <input type="search" id="query" placeholder="${t("Find a challenge…", "Chercher un défi…")}" aria-label="${t("Find a challenge", "Chercher un défi")}" />
 <select id="chapter" aria-label="${t("Chapter", "Chapitre")}"><option value="">${t("All chapters", "Tous les chapitres")}</option>${groups.map((c) => `<option value="${c.part}">${c.part}. ${local(c.title)}</option>`).join("")}</select>
 <select id="difficulty" aria-label="${t("Difficulty", "Difficulté")}">${difficulties()
   .map((d, i) => `<option value="${i || ""}">${d}</option>`)
   .join("")}</select>
 <select id="progress" aria-label="${t("Progress", "Progression")}"><option value="">${t("All statuses", "Tous les statuts")}</option>${Object.entries(
   states(),
 )
   .map(([id, label]) => `<option value="${id}">${label}</option>`)
   .join("")}</select></div>
 <div class="results-bar"><span id="count" role="status"></span><a id="local-exercises" href="#${track}/library">${t("My exercises", "Mes exercices")} →</a><button class="primary" id="paste-exercise">${t("Paste exercise", "Coller un exercice")} <span>${t("AI", "IA")}</span></button><button id="clear" hidden>${t("Clear filters", "Effacer les filtres")}</button></div>
 <div id="results"></div>`;
  bindPaste();
  if (configured)
    root.querySelector("#local-exercises")!.before(communityLink(track));
  const clear = root.querySelector<HTMLButtonElement>("#clear")!;
  const update = () => {
    const { chapter, progress, difficulty, query } = filters;
    const matching = list.filter(
      (p) =>
        (!chapter || String(p.part) === chapter) &&
        (!progress || state(entry(p)) === progress) &&
        (!difficulty || String(p.difficulty) === difficulty) &&
        searchable(
          [...p.title, ...p.prompt, origin(p), p.origin].join(" "),
        ).includes(searchable(query)),
    );
    clear.hidden = !Object.values(filters).some(Boolean);
    root.querySelector("#count")!.textContent =
      matching.length +
      t(" of ", " sur ") +
      list.length +
      t(" challenges", " défis");
    root.querySelector("#results")!.innerHTML =
      groups
        .map((c) => {
          const items = matching.filter((p) => p.part === c.part);
          if (!items.length) return "";
          return `<section class="problem-set"><header><h2><span>${String(c.part).padStart(2, "0")}</span>${local(c.title)}</h2><a href="./learn.html#read/${c.number}">${t("Review chapter", "Revoir le chapitre")} →</a></header>
 <div>${items.map(row).join("")}</div></section>`;
        })
        .join("") ||
      `<p>${t("No matches. Try another search or clear the filters.", "Aucun résultat. Modifie ta recherche ou efface les filtres.")}</p>`;
  };
  for (const key of Object.keys(filters) as (keyof typeof filters)[]) {
    const el = root.querySelector<HTMLInputElement | HTMLSelectElement>(
      "#" + key,
    )!;
    el.value = filters[key];
    el.oninput = () => {
      filters[key] = el.value;
      update();
    };
  }
  clear.onclick = () => {
    filters = blank();
    listing();
    root.querySelector<HTMLInputElement>("#query")!.focus();
  };
  update();
}

async function render() {
  controller?.abort();
  root.querySelector<HTMLDialogElement>("dialog.local-import")?.close();
  const [level, id] = location.hash.slice(1).split("/");
  if (!readTrack(level)) history.replaceState(null, "", "#" + track);
  const target = readTrack(level) ?? track;
  if (target !== track) filters = blank();
  track = target;
  try {
    localStorage.setItem(key, track);
  } catch {}
  const active = (controller = new AbortController());
  if (configured && id && Object.hasOwn(sections, id)) {
    await showCommunity(
      root,
      track,
      id as keyof typeof sections,
      active.signal,
      render,
      tracks,
    );
    return;
  }
  if (id === "library") {
    showLibrary(
      root,
      track,
      tracks,
      difficulties(),
      states(),
      render,
      active.signal,
    );
    if (root.querySelector("#paste-exercise")) bindPaste();
    return;
  }
  let p = catalog.find((p) => p.track === track && p.id === id);
  if (configured && id && isPublic(id)) {
    root.textContent = t(
      "Checking community challenge…",
      "Vérification du défi…",
    );
    try {
      p = await openPublic(id, active.signal);
      if (active.signal.aborted) return;
      if (!p || p.track !== track) throw Error("track");
    } catch {
      if (active.signal.aborted) return;
      root.textContent = t(
        "This challenge is unavailable or no longer published. ",
        "Ce défi est indisponible ou a été retiré. ",
      );
      root.append(communityLink(track));
      return;
    }
  }
  if (id?.startsWith("local.")) {
    root.textContent = t(
      "Opening local exercise…",
      "Ouverture de l’exercice local…",
    );
    try {
      p = await restoreLocal(id, active.signal);
      if (active.signal.aborted) return;
      if (p?.track !== track)
        throw Error(t("Unknown exercise.", "Exercice inconnu."));
    } catch (e) {
      if (active.signal.aborted) return;
      listing();
      root.querySelector("#count")!.textContent = (e as Error).message;
      return;
    }
  }
  if (!p) {
    listing();
    return;
  }
  if (p.id.startsWith("local.")) rememberOpened(p.id);
  problem(
    root,
    p,
    controller.signal,
    isPublic(p.id)
      ? t("Community", "Communauté")
      : p.localExercise
        ? t("Local exercise", "Exercice local")
        : origin(p),
    badge(p),
    tracks[track],
    render,
  );
  if (configured && user) {
    const challenge = p;
    const localDefinition = p.id.startsWith("local.")
      ? p.localExercise?.definition
      : undefined;
    const tool = localDefinition
      ? action(t("Propose this challenge", "Proposer ce défi"), () =>
          requestPublication(root, localDefinition, () => {
            location.hash = track + "/requests";
          }),
        )
      : action(t("Report an issue", "Signaler un problème"), () =>
          reportChallenge(root, challenge.track, challenge.id),
        );
    tool.className = "community-tool";
    root.querySelector(".reveal")!.after(tool);
  }
}

await startLibrary();
window.addEventListener("library-write-error", () => {
  let warning = document.querySelector<HTMLElement>("#storage-warning");
  if (!warning) {
    warning = document.createElement("p");
    warning.id = "storage-warning";
    warning.setAttribute("role", "alert");
    root.prepend(warning);
  }
  warning.hidden = false;
  warning.textContent = t(
    "Could not save locally. Copy your work before leaving.",
    "Enregistrement impossible. Copie ton travail avant de quitter.",
  );
});
mountNavigation("challenges", render, () =>
  track === "fac" ? "university" : "school",
);
window.addEventListener("hashchange", (event) => {
  const previous = new URL(event.oldURL).hash;
  render();
  // Keep the last problem in view when returning to a long, filtered list.
  const row = Array.from(
    root.querySelectorAll<HTMLAnchorElement>(".challenge-row"),
  ).find((link) => link.hash === previous);
  if (row) {
    row.focus({ preventScroll: true });
    row.scrollIntoView({ block: "center" });
    return;
  }
  root.querySelector("h1")?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
render();
