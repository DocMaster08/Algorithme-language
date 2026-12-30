import { configured, user } from "../../account/client.js";
import { communityLink, sections, showCommunity } from "./community-view.js";
import {
  isPublic,
  openPublic,
  publications,
  publicId,
  type Summary,
} from "./community-api.js";
import {
  action,
  el,
  reviewPublication,
  reportChallenge,
  requestPublication,
} from "./publication.js";
import { startLibrary } from "./storage.js";
import { mountNavigation } from "../learn/navigation.js";
import { t, local } from "../learn/journal.js";
import { chapters, type Track } from "../learn/basics/outline.js";
import { restoreLocal } from "./local.js";
import { showLibrary } from "./library-view.js";
import { rememberOpened, searchable } from "./library.js";
import { catalog } from "./catalog.js";
import { savedState } from "./progress.js";
import type { Challenge } from "./model.js";
import { openSection, finishNavigation } from "../learn/transition.js";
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
function badge(p: Pick<Challenge, "difficulty">) {
  return `<span class="difficulty d${p.difficulty}"><svg width="15" height="14" viewBox="0 0 15 14" aria-hidden="true"><path d="M2 13V9M7 13V5M12 13V1"/></svg>${difficulties()[p.difficulty]}</span>`;
}

type Source = "all" | "official" | "community";
let lastSource: Source = "all";
const blank = () => ({ query: "", chapter: "", difficulty: "", progress: "" });
let filters = blank();

async function paste(text = "") {
  const button = root.querySelector<HTMLButtonElement>("#paste-exercise");
  if (!button || button.disabled || document.querySelector("dialog[open]"))
    return;
  const previous = button.textContent;
  button.disabled = true;
  button.textContent = t("Opening…", "Ouverture…");
  try {
    const { openAssistant } = await import("./assistant.js");
    if (!button.isConnected || document.querySelector("dialog[open]")) return;
    const dialog = openAssistant(root, track, undefined, text);
    dialog.addEventListener(
      "close",
      () => {
        if (button.isConnected && location.hash === "#" + track + "/library")
          render();
      },
      { once: true },
    );
  } catch {
    if (button.isConnected)
      alert(
        t(
          "Could not open the assistant. Check your connection and try again.",
          "Impossible d’ouvrir l’assistant. Vérifie ta connexion et réessaie.",
        ),
      );
  } finally {
    button.textContent = previous;
    button.disabled = false;
  }
}
function toolbar(
  current: "explore" | "library" | "requests" | "exam" | "race" | "race/public",
) {
  const nav = el("nav", "", "challenge-nav");
  nav.ariaLabel = t("Challenge sections", "Sections des défis");
  for (const [key, label] of [
    ["explore", t("Explore", "Explorer")],
    ["exam", t("Mock exam", "Examen blanc")],
    ["race", t("Private race", "Course privée")],
    ["race/public", t("Public race", "Course publique")],
    ["library", t("My exercises", "Mes exercices")],
    ["requests", t("My requests", "Mes demandes")],
  ] as const) {
    if (key === "requests" && !user) continue;
    if (
      key === "race/public" &&
      location.origin !== "http://127.0.0.1:4186" &&
      current !== key &&
      import.meta.env.VITE_PUBLIC_RACES !== "enabled"
    )
      continue;
    if (
      key === "race" &&
      location.origin !== "http://127.0.0.1:4186" &&
      current !== "race" &&
      import.meta.env.VITE_PRIVATE_RACES !== "enabled"
    )
      continue;
    const a = el("a", label);
    a.href = "#" + track + (key === "explore" ? "" : "/" + key);
    if (key === current) a.setAttribute("aria-current", "page");
    nav.append(a);
  }
  if (current === "exam" || current === "race" || current === "race/public") {
    root.prepend(nav);
    return;
  }
  const button = action(
    t("Paste exercise", "Coller un exercice"),
    () => paste(),
    "primary",
  );
  button.id = "paste-exercise";
  button.title = t(
    "You can also paste anywhere on this list with Ctrl+V or ⌘V.",
    "Tu peux aussi coller sur la liste avec Ctrl+V ou ⌘V.",
  );
  button.prepend(el("b", "+"));
  const shortcut = el("kbd", /Mac/.test(navigator.platform) ? "⌘ V" : "Ctrl V");
  shortcut.ariaHidden = "true";
  button.append(shortcut);
  nav.append(button);
  root.prepend(nav);
}
document.addEventListener("paste", (event) => {
  if (
    event.defaultPrevented ||
    document.querySelector("dialog[open]") ||
    !root.querySelector("#paste-exercise") ||
    (event.target instanceof Element &&
      event.target.closest("input,textarea,select,[contenteditable]"))
  )
    return;
  const text = event.clipboardData?.getData("text/plain");
  if (text?.trim()) {
    event.preventDefault();
    void paste(text);
  }
});

function listing(signal: AbortSignal, id?: string) {
  const source =
    configured && id === "community"
      ? "community"
      : id === "official"
        ? "official"
        : "all";
  lastSource = source;
  const groups = chapters.filter((c) => c.track === track);
  const official = catalog.filter((p) => p.track === track);
  let shared: Summary[] = [],
    moderator = false,
    loading = configured,
    offline = false;
  document.title = name() + " · " + tracks[track] + " · Algorithme";
  root.innerHTML = `<header class="challenge-hero">
 <div><h1 tabindex="-1">${name()}</h1>
 <p>${t("Choose a chapter or search for a problem. Pass the test cases and use the required method to solve it.", "Choisis un chapitre ou cherche un problème. Réussis les tests en utilisant la méthode demandée.")}</p></div>
 <div class="score"><small>${tracks[track]} · ${source === "community" ? t("Community", "Communauté") : source === "official" || !configured ? t("Official", "Officiels") : t("All sources", "Toutes les sources")}</small><strong></strong> ${t("solved", "résolus")}
 <progress aria-label="${t("Solved", "Résolus")}"></progress></div></header>
 ${track === "bac" ? '<p><a class="read-link" href="./learn.html#bac/series">' + t("All 65 exercises from the Bac manual", "Les 65 exercices du manuel du Bac") + " →</a></p>" : ""}
 <nav class="tracks" aria-label="${t("Study level", "Cursus")}">${Object.entries(
   tracks,
 )
   .map(
     ([key, label]) =>
       `<a data-track="${key}" ${key === track ? 'aria-current="page"' : ""} href="#${key}${source === "all" ? "" : "/" + source}">${label} <span></span></a>`,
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
   .map(([key, label]) => `<option value="${key}">${label}</option>`)
   .join("")}</select>
 </div>
 <div class="results-bar"><span id="count" role="status"></span><button id="clear" hidden>${t("Clear filters", "Effacer les filtres")}</button></div>
 <div id="community-note" role="status"></div>
 <div id="results"></div>`;
  toolbar("explore");
  const bar = root.querySelector(".results-bar")!;
  if (configured) {
    const options = el("nav", "", "source-picker");
    options.ariaLabel = t("Challenge source", "Source des défis");
    for (const [value, label] of [
      ["all", t("All", "Tous")],
      ["official", t("Official", "Officiels")],
      ["community", t("Community", "Communauté")],
    ] as const) {
      const a = el("a", label);
      a.href = "#" + track + (value === "all" ? "" : "/" + value);
      if (value === source) a.setAttribute("aria-current", "page");
      options.append(a);
    }
    bar.prepend(options);
  }
  const clear = root.querySelector<HTMLButtonElement>("#clear")!;
  const results = root.querySelector("#results")!;
  const note = root.querySelector("#community-note")!;
  function update() {
    const counts = [...catalog, ...shared];
    for (const a of root.querySelectorAll<HTMLAnchorElement>("[data-track]")) {
      a.querySelector("span")!.textContent = String(
        counts.filter(
          (p) =>
            p.track === a.dataset.track &&
            (source === "all" || (source === "community") === "submitted" in p),
        ).length,
      );
    }
    const list = [
      ...(source === "community" ? [] : official),
      ...(source === "official" ? [] : shared.filter((p) => p.track === track)),
    ];
    const entries = list.map((item) => {
      const remote = "submitted" in item;
      const id = remote ? publicId(item.id) : item.id;
      return {
        item,
        id,
        status: savedState(id),
        label: remote ? t("Community", "Communauté") : origin(item),
      } as const;
    });
    const done = entries.filter((e) => e.status === "solved").length;
    root.querySelector(".score strong")!.innerHTML =
      done + " <span>/ " + list.length + "</span>";
    const meter = root.querySelector("progress")!;
    meter.ariaLabel =
      t("Solved", "Résolus") +
      " · " +
      root.querySelector(".score small")!.textContent;
    meter.max = list.length || 1;
    meter.value = done;
    const { chapter, difficulty, progress, query } = filters;
    const term = searchable(query);
    const matching = entries.filter(
      ({ item: p, status, label }) =>
        (!chapter || String(p.part) === chapter) &&
        (!progress || status === progress) &&
        (!difficulty || String(p.difficulty) === difficulty) &&
        searchable(
          [...p.title, ...p.prompt, label, "origin" in p ? p.origin : ""].join(
            " ",
          ),
        ).includes(term),
    );
    clear.hidden = !Object.values(filters).some(Boolean);
    root.querySelector("#count")!.textContent =
      matching.length +
      t(" of ", " sur ") +
      list.length +
      t(" challenges", " défis");
    note.replaceChildren();
    if (configured && source !== "official") {
      if (offline)
        note.append(
          el(
            "span",
            t(
              "Community challenges are unavailable. Your saved work is safe.",
              "Les défis de la communauté sont indisponibles. Ton travail est conservé.",
            ),
          ),
          action(t("Retry", "Réessayer"), render),
        );
      else if (loading)
        note.textContent = t(
          "Loading community challenges…",
          "Chargement des défis de la communauté…",
        );
      else if (moderator)
        note.append(
          communityLink(track, "moderation"),
          communityLink(track, "reports"),
        );
    }
    results.replaceChildren();
    for (const c of groups) {
      const items = matching.filter(({ item }) => item.part === c.part);
      if (!items.length) continue;
      const section = el("section", "", "problem-set");
      section.innerHTML = `<header><h2><span>${String(c.part).padStart(2, "0")}</span>${local(c.title)}</h2><a href="./learn.html#read/${c.number}">${t("Review chapter", "Revoir le chapitre")} →</a></header>`;
      const rows = el("div");
      for (const { id, item, status, label } of items) {
        const a = el("a", "", "challenge-row " + status);
        a.href = "#" + track + "/" + id;
        const title = el("span", "", "row-name");
        title.append(
          el("i", status === "solved" ? "✓" : ""),
          el("strong", local(item.title)),
        );
        const remote = "submitted" in item;
        if (remote)
          title.append(
            el("small", t("Community", "Communauté"), "shared-label"),
          );
        a.append(
          title,
          el(
            "span",
            remote
              ? item.mode === "routine"
                ? t("Routine", "Module")
                : t("Program", "Programme")
              : label,
            "row-origin",
          ),
        );
        a.insertAdjacentHTML("beforeend", badge(item));
        a.append(
          el("span", states()[status], "row-status"),
          el("span", "→", "go"),
        );
        if (moderator && remote) {
          const line = el("div", "", "managed-challenge");
          line.append(
            a,
            action(
              t("Manage", "Gérer"),
              () => reviewPublication(root, item, true, render),
              "community-tool",
            ),
          );
          rows.append(line);
        } else rows.append(a);
      }
      section.append(rows);
      results.append(section);
    }
    if (!matching.length && source === "community" && !list.length) {
      if (!offline && !loading) {
        results.append(
          el(
            "p",
            t(
              "No community challenges for this level yet. Try another level or propose a saved exercise.",
              "Aucun défi de la communauté pour ce cursus. Essaie un autre cursus ou propose un exercice enregistré.",
            ),
          ),
        );
        if (!user)
          results.append(
            action(
              t("Sign in to contribute", "Se connecter pour contribuer"),
              () =>
                document
                  .querySelector<HTMLButtonElement>(".account-button")
                  ?.click(),
            ),
          );
      }
    } else if (!matching.length)
      results.append(
        el(
          "p",
          t(
            "No matches. Try another search or clear the filters.",
            "Aucun résultat. Modifie ta recherche ou efface les filtres.",
          ),
        ),
      );
  }
  const keys = Object.keys(filters) as (keyof typeof filters)[];
  for (const key of keys) {
    const field = root.querySelector<HTMLInputElement | HTMLSelectElement>(
      "#" + key,
    )!;
    field.value = filters[key];
    field.oninput = () => {
      filters[key] = field.value;
      update();
    };
  }
  clear.onclick = () => {
    filters = blank();
    for (const key of keys)
      root.querySelector<HTMLInputElement | HTMLSelectElement>(
        "#" + key,
      )!.value = "";
    update();
    root.querySelector<HTMLInputElement>("#query")!.focus();
  };
  update();
  if (configured && source !== "official")
    void publications("public", signal)
      .then((result) => {
        shared = result.items;
        moderator = result.moderator;
      })
      .catch(() => {
        offline = true;
      })
      .finally(() => {
        loading = false;
        if (!signal.aborted) update();
      });
}

async function render() {
  controller?.abort();
  root.querySelector<HTMLDialogElement>("dialog.local-import")?.close();
  const [level, id, requested] = location.hash.slice(1).split("/");
  if (!readTrack(level)) history.replaceState(null, "", "#" + track);
  const target = readTrack(level) ?? track;
  if (target !== track) {
    filters = blank();
    lastSource = "all";
  }
  track = target;
  try {
    localStorage.setItem(key, track);
  } catch {}
  const active = (controller = new AbortController());
  if (configured && id && Object.hasOwn(sections, id)) {
    const pending = showCommunity(
      root,
      track,
      id as keyof typeof sections,
      active.signal,
      render,
      tracks,
      requested,
    );
    toolbar("requests");
    await pending;
    return;
  }
  if (id === "race") {
    const race = await openSection(
      root,
      active.signal,
      () => import("./race/view.js"),
      t("Opening private race…", "Ouverture de la course…"),
      "#" + track,
    );
    if (race && !active.signal.aborted) {
      const panel = el("section", "", "race");
      root.replaceChildren(panel);
      toolbar(requested === "public" ? "race/public" : "race");
      await race.openRace(panel, track, requested, active.signal);
    }
    return;
  }
  if (id === "exam") {
    const exam = await openSection(
      root,
      active.signal,
      () => import("./exam/view.js"),
      t("Preparing exam…", "Préparation de l’examen…"),
      "#" + track,
    );
    if (exam && !active.signal.aborted) {
      await exam.showExam(
        root,
        track,
        tracks,
        difficulties(),
        active.signal,
        requested,
        render,
      );
      if (!active.signal.aborted && root.querySelector(".exam-heading"))
        toolbar("exam");
    }
    return;
  }
  if (id === "library") {
    lastSource = "all";
    showLibrary(
      root,
      track,
      tracks,
      difficulties(),
      states(),
      render,
      active.signal,
    );
    toolbar("library");
    return;
  }
  if (id === "paste" || level === "paste") {
    history.replaceState(null, "", "#" + track + "/library");
    await render();
    root.querySelector<HTMLButtonElement>("#paste-exercise")?.click();
    return;
  }
  let p = catalog.find((p) => p.track === track && p.id === id);
  if (configured && id && isPublic(id)) {
    root.replaceChildren(
      el("p", t("Checking community challenge…", "Vérification du défi…")),
    );
    root.firstElementChild!.setAttribute("role", "status");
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
      root.append(
        communityLink(track),
        action(t("Retry", "Réessayer"), () => void render()),
      );
      return;
    }
  }
  if (id?.startsWith("local.")) {
    root.replaceChildren(
      el("p", t("Opening local exercise…", "Ouverture de l’exercice local…")),
    );
    root.firstElementChild!.setAttribute("role", "status");
    try {
      p = await restoreLocal(id, active.signal);
      if (active.signal.aborted) return;
      if (p?.track !== track)
        throw Error(t("Unknown exercise.", "Exercice inconnu."));
    } catch (e) {
      if (active.signal.aborted) return;
      listing(active.signal);
      root.querySelector("#count")!.textContent = (e as Error).message;
      return;
    }
  }
  if (!p) {
    listing(active.signal, id);
    return;
  }
  if (p.id.startsWith("local.")) rememberOpened(p.id);
  const page = await openSection(
    root,
    active.signal,
    () => import("./problem.js"),
    t("Opening challenge…", "Ouverture du défi…"),
    "#" + track,
  );
  if (!page) return;
  page.problem(
    root,
    p,
    active.signal,
    isPublic(p.id)
      ? t("Community", "Communauté")
      : p.localExercise
        ? t("Local exercise", "Exercice local")
        : origin(p),
    badge(p),
    tracks[track],
    render,
    lastSource,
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
window.addEventListener("hashchange", async (event) => {
  const previous = new URL(event.oldURL).hash;
  const task = render(),
    active = controller;
  await task;
  if (active !== controller) return;
  // Keep the last problem in view when returning to a long, filtered list.
  const row = Array.from(
    root.querySelectorAll<HTMLAnchorElement>(".challenge-row"),
  ).find((link) => link.hash === previous);
  if (row) {
    row.focus({ preventScroll: true });
    row.scrollIntoView({ block: "center" });
    return;
  }
  finishNavigation(root);
});
await render();
