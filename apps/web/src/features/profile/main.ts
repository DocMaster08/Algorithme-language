import { traceButton } from "../playground/launch.js";
import { drillFor } from "./drills.js";
import {
  clearRevision,
  recommendations,
  revisionHistory,
} from "../playground/revision.js";
import { lessonURL, activityURL, version } from "../learn/connections.js";
import { mountNavigation } from "../learn/navigation.js";
import { t, local, journal, dueItems } from "../learn/journal.js";
import { user, configured } from "../../account/client.js";
import { activityLog, startLibrary } from "../challenges/storage.js";
import { loadLibrary, type SavedExercise } from "../challenges/library.js";
import { catalog } from "../challenges/catalog.js";
import { publications, type Summary } from "../challenges/community-api.js";
import { el, action } from "../challenges/publication.js";
import { publicationStates } from "../challenges/community-view.js";
import {
  challengeProgress,
  practice,
  study,
  workbookProgress,
  levels,
  currentTrack,
  tracks,
  timeline,
  type EventRow,
} from "./overview.js";
import { historyOnDevice } from "../challenges/exam/records.js";
import "./profile.css";

const root = document.querySelector<HTMLElement>("#app")!;
await startLibrary();
let items: SavedExercise[] = [],
  recent: SavedExercise | undefined;
let storageError = false;
try {
  const library = loadLibrary(catalog);
  items = library.items;
  recent = library.resume;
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

let historyVersion = 0;
async function history() {
  const area = root.querySelector<HTMLElement>(".events")!;
  const version = ++historyVersion;
  area.setAttribute("aria-busy", "true");
  if (!area.hasChildNodes())
    area.textContent = t("Loading history…", "Chargement de l’historique…");
  try {
    const attempts =
      filter === "practice" ? [] : await activityLog(limit + 1, filter);
    if (version !== historyVersion || !area.isConnected) return;
    const moreFocused = area.contains(document.activeElement);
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
    if (moreFocused) {
      const target = area.querySelector<HTMLElement>(".more") ?? area;
      target.tabIndex = 0;
      target.focus({ preventScroll: true });
    }
  } catch {
    if (version === historyVersion)
      area.replaceChildren(
        el("p", t("History unavailable.", "Historique indisponible.")),
        action(t("Retry", "Réessayer"), () => void history(), "more"),
      );
  } finally {
    if (version === historyVersion) area.removeAttribute("aria-busy");
  }
}
function progress() {
  const grid = root.querySelector(".stats")!;
  const focused = grid.contains(document.activeElement)
    ? [...grid.querySelectorAll("a,select")].indexOf(document.activeElement!)
    : -1;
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
    progress();
    root.querySelector<HTMLSelectElement>(".stat select")?.focus();
  };
  grid.firstElementChild!.querySelector(".stat-numbers")!.append(select);
  const due = dueItems();
  const book = workbookProgress();
  const detail = () => el("div", "", "stat-detail");
  const workbook = detail(),
    reviews = detail(),
    levelsList = detail();
  workbook.append(
    link(
      t("Bac workbook", "Manuel du Bac") +
        " · " +
        book.done +
        " / " +
        book.total,
      book.href,
    ),
  );
  reviews.append(
    due.length
      ? link(
          t("Practice reviews due", "Révisions d’entraînement à faire") +
            " · " +
            due.length,
          "./practice.html#review/" + due[0]!.id,
          "due",
        )
      : el(
          "span",
          t(
            "No Practice reviews due",
            "Aucune révision d’entraînement à faire",
          ),
        ),
  );
  levelsList.append(
    el(
      "strong",
      t("All levels", "Tous les niveaux") +
        " · " +
        (!configured || loading || disconnected
          ? t("Official", "Officiels")
          : t("All sources", "Toutes les sources")),
    ),
  );
  for (const { level, done, total } of cp.breakdown) {
    levelsList.append(
      link(
        tracks[level] + " · " + done + " / " + total,
        "./challenges.html#" +
          level +
          ((loading || disconnected) && configured ? "/official" : ""),
      ),
    );
  }
  grid.children[0]!.append(workbook);
  grid.children[1]!.append(reviews);
  grid.children[2]!.append(levelsList);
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
  if (focused >= 0)
    grid
      .querySelectorAll<HTMLElement>("a,select")
      [focused]?.focus({ preventScroll: true });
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
function revisionPanel(focus = "") {
  const section = root.querySelector<HTMLElement>("#xray-revision")!;
  const records = revisionHistory();
  const plans = recommendations(records);
  const title = el("h2", t("X-Ray revision", "Révision X-Ray"));
  title.tabIndex = -1;
  section.replaceChildren(title);
  const intro = el(
    "p",
    plans.length
      ? t(
          "Two misses in the same edition put a skill here. Get two different predictions right in a row on your first try to clear it.",
          "Deux erreurs dans la même version ajoutent une notion ici. Réussis deux prédictions différentes de suite dès le premier essai pour la retirer.",
        )
      : records.length
        ? t(
            "No recurring difficulty right now. Keep predicting as you practise.",
            "Aucune difficulté récurrente pour le moment. Continue à prédire en t’entraînant.",
          )
        : t(
            "Try a prediction in X-Ray. A topic appears here after two mistakes.",
            "Essaie une prédiction dans X-Ray. Une notion apparaît ici après deux erreurs.",
          ),
  );
  section.append(intro);
  if (!plans.length)
    section.append(
      link(t("Open Playground", "Ouvrir le bac à sable"), "./", "more"),
    );
  for (const { skill, misses, school, improving, last } of plans) {
    const { topic, request, line, title, hint, alternate } = drillFor(
      skill,
      school,
      last,
    );
    const row = el("article", "", "revision-row");
    const info = el("div", "");
    const name = local(title) + " · " + (school ? "V1" : "V2");
    info.append(
      el("h3", name),
      el(
        "p",
        t("Recent errors", "Erreurs récentes") +
          " · " +
          misses +
          (improving
            ? t(
                " · 1 / 2 correct. Try a different prompt next",
                " · 1 / 2 réussie. Essaie une autre prédiction",
              )
            : ""),
      ),
      el("p", local(hint)),
    );
    const actions = el("div", "", "revision-links");
    const drill = traceButton(
      () => request,
      {
        startLine: line,
        onClose: () => {
          if (section.isConnected) revisionPanel(name);
        },
      },
      alternate
        ? t("Prediction 2", "Prédiction 2")
        : t("Prediction 1", "Prédiction 1"),
    );
    drill.dataset.skill = name;
    drill.ariaLabel = drill.textContent + " · " + name;
    const learn = link(
      t("Review lesson", "Revoir la leçon") + " · " + version(topic),
      lessonURL(topic),
    );
    const practise = link(
      t("Practice", "S’entraîner"),
      activityURL(topic, "practice", topic.practice),
    );
    for (const a of [learn, practise])
      a.ariaLabel = a.textContent + " · " + name;
    actions.append(drill, learn, practise);
    row.append(info, actions);
    section.append(row);
  }
  section.append(
    el(
      "small",
      t(
        "Only on this device. Up to 80 first attempts and array bounds errors. Entries expire after 30 days and are removed when next opened. No code or answers are saved here.",
        "Sur cet appareil uniquement. Jusqu’à 80 premiers essais et erreurs d’indice. Les données expirent après 30 jours et sont effacées à la prochaine ouverture. Aucun code ni réponse n’est conservé ici.",
      ),
    ),
  );
  if (records.length) {
    const clear = action(
      t("Clear revision history", "Effacer l’historique de révision"),
      async () => {
        if (
          !confirm(
            t(
              "Clear X-Ray history for this profile on this device? Grades and Practice reviews will stay unchanged.",
              "Effacer l’historique X-Ray de ce profil sur cet appareil ? Les notes et les révisions d’entraînement seront conservées.",
            ),
          )
        )
          return;
        clear.disabled = true;
        try {
          await clearRevision();
          revisionPanel("cleared");
        } catch {
          clear.disabled = false;
          const error = el(
            "p",
            t(
              "Could not clear history. Try again.",
              "Impossible d’effacer l’historique. Réessaie.",
            ),
          );
          error.role = "alert";
          clear.after(error);
        }
      },
      "clear-revision",
    );
    section.append(clear);
  }
  if (focus) {
    const next = [
      ...section.querySelectorAll<HTMLButtonElement>("[data-skill]"),
    ].find((b) => b.dataset.skill === focus);
    if (!next) {
      const message = el(
        "p",
        focus === "cleared"
          ? t("Revision history cleared.", "Historique de révision effacé.")
          : focus + t(" · Revision complete", " · Révision terminée"),
      );
      message.role = "status";
      title.after(message);
    }
    (next ?? title).focus();
  }
}
function render() {
  document.title = t("My profile", "Mon profil") + " · Algorithme";
  root.innerHTML = `<header class="profile-head"><div class="portrait"></div><div><h1>${t("My profile", "Mon profil")}</h1><p></p></div></header>
 <section class="stats"></section>
 <section id="xray-revision" class="student-box"></section>
 <div class="profile-sections"><section class="student-box"><header><h2>${t("Exercise history", "Historique des exercices")}</h2>
 <select aria-label="${t("History filter", "Filtrer l’historique")}"><option value="">${t("All activity", "Toute l’activité")}</option><option value="practice">${t("Practice", "Entraînement")}</option><option value="catalog">${t("Challenges", "Défis")}</option><option value="private">${t("My exercises", "Mes exercices")}</option></select></header><div class="events"></div></section>
 <aside><section class="student-box my-exams"></section><section class="student-box my-library"></section><section class="student-box my-requests"></section></aside></div>`;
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
  const exams = root.querySelector(".my-exams")!;
  exams.append(el("h2", t("Mock exams", "Examens blancs")));
  void historyOnDevice()
    .then((rows) => {
      const older = el("details");
      older.append(el("summary", t("Older papers", "Anciennes copies")));
      for (const [i, a] of rows.entries()) {
        const status =
          a.submitted?.reason === "manual"
            ? t("Submitted", "Rendue")
            : a.submitted || a.deadline <= Date.now()
              ? t("Time up", "Temps écoulé")
              : t("Resume", "Reprendre");
        const level = a.paper.settings.track;
        const date = new Date(a.started).toLocaleString(journal.language, {
          dateStyle: "short",
          timeStyle: "short",
        });
        const item = link(
          (a.result ? a.result.total + " / 20" : status) +
            " · " +
            tracks[level] +
            " · " +
            date,
          "./challenges.html#" + level + "/exam/" + a.id,
          "resume-item",
        );
        (i < 4 ? exams : older).append(item);
      }
      if (rows.length > 4) exams.append(older);
      if (!rows.length)
        exams.append(
          el(
            "p",
            t(
              "Timed papers are saved on this device.",
              "Les copies chronométrées sont enregistrées sur cet appareil.",
            ),
          ),
        );
    })
    .catch(() =>
      exams.append(
        el(
          "p",
          t(
            "Exam history unavailable.",
            "Historique des examens indisponible.",
          ),
        ),
      ),
    );
  exams.append(
    link(t("Open mock exams →", "Examens blancs →"), url("/exam"), "more"),
  );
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
  revisionPanel();
  history();
  publicationsPanel();
}
window.addEventListener("revision-cleared", () => revisionPanel());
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
