import { mountNavigation } from "../learn/navigation.js";
import { t, local, journal, dueItems } from "../learn/journal.js";
import { user, configured } from "../../account/client.js";
import {
  activityLog,
  startLibrary,
  type Activity,
} from "../challenges/storage.js";
import { loadLibrary, type SavedExercise } from "../challenges/library.js";
import { catalog } from "../challenges/catalog.js";
import { publications, type Summary } from "../challenges/community-api.js";
import { el, action } from "../challenges/publication.js";
import { publicationStates } from "../challenges/community-view.js";
import {
  challengeProgress,
  practice,
  study,
  levels,
  currentTrack,
  tracks,
  timeline,
  type EventRow,
} from "./overview.js";
import "./profile.css";

const root = document.querySelector<HTMLElement>("#app")!;
await startLibrary();
let items: SavedExercise[] = [],
  recent: SavedExercise | undefined,
  attempts: Activity[] = [];
let storageError = false;
try {
  const library = loadLibrary(catalog);
  items = library.items;
  recent = library.resume;
  attempts = await activityLog();
} catch {
  storageError = true;
}
let community: Summary[] = [],
  requests: Summary[] = [];
let disconnected = false,
  requestsFailed = false,
  moderator = false;
let loading = configured,
  waiting = !!user;
let limit = 6,
  filter = "";
let track = currentTrack();
const url = (route: string) => "./challenges.html#" + track + route;
function link(label: string, href: string, style = "") {
  const a = el("a", label, style);
  a.href = href;
  return a;
}
const paths = {
  learn: "M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1z M12 6v14",
  practice: "M7 4 2 12l5 8 M17 4l5 8-5 8 M14 3l-4 18",
  challenge:
    "M6 3h12v6a6 6 0 1 1-12 0z M6 5H2q0 6 5 6 M18 5h4q0 6-5 6 M12 15v5 M7 21h10",
};
function card(
  icon: keyof typeof paths,
  name: string,
  unit: string,
  progress: ReturnType<typeof practice>,
  href: string,
) {
  const panel = el("article", "", "stat " + icon);
  const top = link("", href, "stat-title");
  top.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[icon]}"/></svg>`;
  top.append(el("h2", name), el("span", "→"));
  const numbers = el("div", "", "stat-numbers");
  const value = el("span", "", "metric");
  value.append(
    el("b", String(progress.done)),
    " / " + progress.total + " " + unit,
  );
  numbers.append(value);
  const meter = el("progress");
  meter.max = progress.total || 1;
  meter.value = progress.done;
  meter.ariaLabel = name;
  const go = link("", progress.href, "stat-next");
  go.append(el("span", progress.title), el("b", "→"));
  panel.append(top, numbers, meter, go);
  return panel;
}
function historyRow(a: EventRow) {
  const row = a.href ? link("", a.href) : el("div");
  row.className = "event-row";
  const label =
    a.group === "practice"
      ? t("Practice", "Entraînement")
      : a.group === "catalog"
        ? t("Challenges", "Défis")
        : t("My exercises", "Mes exercices");
  const date = new Date(a.time).toLocaleString(journal.language, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const content = el("div");
  content.append(el("strong", a.title), el("small", label + " · " + date));
  const status =
    a.kind === "run"
      ? a.success
        ? t("Ran", "Exécuté")
        : t("Run error", "Erreur")
      : a.success
        ? a.kind === "review"
          ? t("Reviewed", "Révisé")
          : t("Passed", "Réussi")
        : t("Try again", "À revoir");
  row.append(content, el("span", status, a.success ? "ok" : "retry"));
  return row;
}

function history() {
  const area = root.querySelector(".events")!;
  const rows = timeline(attempts, items, community).filter(
    (a) => !filter || a.group === filter,
  );
  area.replaceChildren(...rows.slice(0, limit).map(historyRow));
  if (!rows.length)
    area.append(
      el(
        "p",
        t(
          "Check a challenge or try a Practice problem to see your attempts here.",
          "Vérifie un défi ou fais un exercice d’entraînement pour voir tes essais ici.",
        ),
      ),
    );
  if (rows.length > limit)
    area.append(
      action(
        t("Show more", "Afficher la suite"),
        () => {
          limit += 10;
          history();
        },
        "more",
      ),
    );
}
function progress() {
  const grid = root.querySelector(".stats")!;
  const cp = challengeProgress(community);
  const learn = study(track);
  grid.replaceChildren(
    card(
      "learn",
      t("Learn", "Apprendre"),
      t("steps", "étapes"),
      learn,
      "./learn.html#" + track,
    ),
    card(
      "practice",
      t("Practice", "S’entraîner"),
      t("problems", "exercices"),
      practice(),
      "./practice.html",
    ),
    card(
      "challenge",
      t("Challenges", "Défis"),
      t("solved", "résolus"),
      cp,
      "./challenges.html",
    ),
  );
  const select = el("select");
  select.ariaLabel = t("Learning track", "Cursus d’apprentissage");
  for (const level of levels) select.add(new Option(tracks[level], level));
  select.value = track;
  select.onchange = () => {
    track = select.value as typeof track;
    render();
    root.querySelector<HTMLSelectElement>(".stat select")?.focus();
  };
  grid.firstElementChild!.querySelector(".stat-numbers")!.append(select);
  const due = dueItems();
  if (due.length)
    grid.children[1]!.querySelector(".stat-numbers")!.append(
      link(
        due.length + t(" due", " à revoir"),
        "./practice.html#review/" + due[0]!.id,
        "due",
      ),
    );
  if (loading || disconnected)
    grid
      .lastElementChild!.querySelector(".stat-numbers")!
      .append(
        el(
          "small",
          loading
            ? t("Loading…", "Chargement…")
            : t("Official only", "Officiels seuls"),
        ),
      );
}
function publicationsPanel() {
  const panel = root.querySelector(".my-requests")!;
  panel.replaceChildren(
    el("h2", t("Publication requests", "Demandes de publication")),
  );
  if (!user) {
    panel.append(
      el(
        "p",
        configured
          ? t(
              "Sign in to propose an exercise and follow the review.",
              "Connecte-toi pour proposer un exercice et suivre sa validation.",
            )
          : t(
              "Publication requires a connected account.",
              "Un compte connecté est nécessaire pour publier.",
            ),
      ),
    );
    if (configured)
      panel.append(action(t("Sign in", "Connexion"), account, "more"));
    return;
  }
  if (waiting) {
    panel.append(el("p", t("Loading…", "Chargement…")));
    return;
  }
  if (requestsFailed)
    panel.append(
      el(
        "p",
        t(
          "Requests are unavailable. Try again later.",
          "Demandes indisponibles. Réessaie plus tard.",
        ),
      ),
    );
  else if (!requests.length)
    panel.append(
      el(
        "p",
        t(
          "Select Propose in My exercises to submit your first challenge.",
          "Choisis Proposer dans Mes exercices pour soumettre ton premier défi.",
        ),
      ),
    );
  for (const item of requests.slice(0, 4)) {
    const a = link("", url("/requests/" + item.id), "request-link");
    a.append(
      el("strong", local(item.title)),
      el(
        "small",
        publicationStates()[item.status] +
          " · " +
          new Date(item.submitted).toLocaleDateString(journal.language),
      ),
    );
    panel.append(a);
  }
  panel.append(
    link(
      t("All requests →", "Toutes les demandes →"),
      url("/requests"),
      "more",
    ),
  );
  if (moderator) {
    const admin = el("div", "", "review-links");
    admin.append(
      link(t("Review queue", "À valider"), url("/moderation")),
      link(t("Reports", "Signalements"), url("/reports")),
    );
    panel.append(admin);
  }
}
const account = () =>
  document.querySelector<HTMLButtonElement>(".account-button")?.click();
function render() {
  document.title = t("My profile", "Mon profil") + " · Algorithme";
  root.innerHTML = `<header class="profile-head"><div class="portrait"></div><div><h1>${t("My profile", "Mon profil")}</h1><p></p></div></header>
 <section class="stats"></section>
 <div class="profile-sections"><section class="student-box"><header><h2>${t("Exercise history", "Historique des exercices")}</h2>
 <select aria-label="${t("History filter", "Filtrer l’historique")}"><option value="">${t("All activity", "Toute l’activité")}</option><option value="practice">${t("Practice", "Entraînement")}</option><option value="catalog">${t("Challenges", "Défis")}</option><option value="private">${t("My exercises", "Mes exercices")}</option></select></header><div class="events"></div></section>
 <aside><section class="student-box my-library"></section><section class="student-box my-requests"></section></aside></div>`;
  const head = root.querySelector(".profile-head")!;
  head.querySelector(".portrait")!.textContent =
    user?.email?.slice(0, 1).toUpperCase() ?? ">_";
  head.querySelector("p")!.textContent =
    user?.email ??
    t("Guest · Saved on this device", "Invité · Enregistré sur cet appareil");
  if (configured)
    head.append(
      action(
        user
          ? t("Account & sync", "Compte et synchro")
          : t("Sign in", "Connexion"),
        account,
        "account-settings",
      ),
    );
  const picker = root.querySelector<HTMLSelectElement>(".student-box select")!;
  picker.value = filter;
  picker.onchange = () => {
    filter = picker.value;
    limit = 6;
    history();
  };
  const library = root.querySelector(".my-library")!;
  library.append(el("h2", t("My exercises", "Mes exercices")));
  const solved = items.filter((i) => i.status === "solved").length;
  library.append(
    el(
      "p",
      storageError
        ? t(
            "Could not load your history.",
            "Impossible de charger ton historique.",
          )
        : items.length
          ? solved + " / " + items.length + t(" solved", " résolus")
          : t(
              "Paste an exercise to start your private library.",
              "Colle un énoncé pour créer ta bibliothèque privée.",
            ),
    ),
  );
  if (recent)
    library.append(
      link(
        t("Resume · ", "Reprendre · ") + local(recent.definition.title),
        "./challenges.html#" + recent.definition.track + "/" + recent.id,
        "resume-item",
      ),
    );
  library.append(
    link(t("Open library →", "Mes exercices →"), url("/library"), "more"),
    link(t("+ Paste exercise", "+ Coller un exercice"), url("/paste"), "more"),
  );
  progress();
  history();
  publicationsPanel();
}
mountNavigation("profile", render, () =>
  track === "fac" ? "university" : "school",
);
render();
const signal = new AbortController().signal;
if (configured)
  void publications("public", signal)
    .then((result) => {
      community = result.items;
    })
    .catch(() => {
      disconnected = true;
    })
    .finally(() => {
      loading = false;
      progress();
      history();
    });
if (user)
  void publications("mine", signal)
    .then((result) => {
      requests = result.items;
      moderator = result.moderator;
    })
    .catch(() => {
      requestsFailed = true;
    })
    .finally(() => {
      waiting = false;
      publicationsPanel();
    });
window.addEventListener("pageshow", (event) => {
  if (event.persisted) location.reload();
});
