import { relatedTo } from "./connections.js";

import { mountNavigation } from "./navigation.js";
import { topics, problems, challenges, type Problem } from "./course.js";
import { finishNavigation } from "./transition.js";
import { t, local, journal, persist, dueItems } from "./journal.js";
import { openGuide } from "./guide.js";
import { binary } from "./binary.js";
import { practice } from "./practice.js";
import { restore } from "./progress.js";

const app = document.querySelector("main")!;
const get = (id: string) => document.getElementById(id)!;
let view: { dispose(): void; translate(): void } | undefined;
const foundations: Record<string, string> = {
  search: "maximum",
  sorting: "maximum",
  lists: "copy",
};
const belongs = (item: Problem) => topics.find((g) => g.items.includes(item))!;
const done = (item: Problem) => !!journal.entries[item.id]?.passed;
function stage(item: Problem) {
  const entry = journal.entries[item.id];
  if (done(item))
    return challenges.includes(item) && entry?.independent
      ? t("Solved independently", "Résolu en autonomie")
      : t("Practiced", "Entraînement réussi");
  if (challenges.includes(item)) return t("Challenge", "Défi");
  const current = item.id === "find9" ? restore().stage : entry?.stage;
  if (current === "edit" || current === "code")
    return t("Practice", "Pratiquer");
  if (current === "repeat" || current === "observe")
    return t("Observe", "Observer");
  return t("Predict", "Prévoir");
}
function dashboard() {
  const completed = problems.filter(done).length;
  const recent = problems.find((p) => p.id === journal.last);
  const resume =
    recent && !done(recent)
      ? recent
      : (problems.find((p) => !done(p)) ?? recent ?? problems[0]!);
  const now = new Date();
  const today =
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
  const daily = challenges[today % challenges.length]!;
  const due = dueItems();
  const attempts = journal.attempts.filter(
    (a) => now.getTime() - a.time < 7 * 86400000,
  );
  const reviews = new Set(
    attempts.filter((a) => a.review && a.success).map((a) => a.id),
  );
  const passed = new Set(
    attempts.filter((a) => a.success && !a.review).map((a) => a.id),
  );
  const nextDue = Math.min(
    ...Object.values(journal.entries).map((e) => e.due ?? Infinity),
  );
  const heroLabel =
    completed === problems.length
      ? t("Practice again", "Reprendre")
      : recent
        ? t("Continue practicing", "Continuer")
        : t("Start practicing", "Commencer");
  const topic = belongs(resume);
  document.title = t(
    "Skill map · Algorithme",
    "Carte des compétences · Algorithme",
  );
  app.innerHTML = `<div class="map-heading"><h1>${t("Algorithm practice", "Pratique des algorithmes")}</h1><div class="overall"><strong>${completed} / ${problems.length}</strong> ${t("completed", "terminés")}<progress value="${completed}" max="${problems.length}" aria-label="${t("Overall progress", "Progression globale")}"></progress></div></div>
 <div class="dashboard"><div class="path">
 <section class="hero"><div class="hero-content"><p class="kicker">${local(topic.title)} · ${stage(resume)}</p>
 <h2>${local(resume.title)}</h2><p>${local(resume.goal)}</p>
 <a class="launch" href="#${done(resume) ? "review/" : ""}${resume.id}">${heroLabel} <span>→</span></a></div>
 <div class="histogram" aria-hidden="true">${[21, 34, 27, 53, 47, 71, 65, 88, 100].map((h) => `<i style="height:${h}%"></i>`).join("")}</div></section>
 <div class="map-title"><h2>${t("Skill map", "Carte des compétences")}</h2><span>${t("Select any lesson or challenge", "Choisissez une leçon ou un défi")}</span></div>
 <div class="map-grid">${topics
   .map((group) => {
     const count = group.items.filter(done).length;
     return `<section class="skill ${group === topic ? "current" : ""}"><div class="skill-head"><span class="symbol" aria-hidden="true">${group.symbol}</span><h3>${local(group.title)}</h3><small>${count}/${group.items.length}</small></div>
 <div class="segments" aria-hidden="true">${group.items.map((p) => `<i class="${done(p) ? "won" : ""}"></i>`).join("")}</div>
 ${group.items
   .map(
     (
       p,
     ) => `<a href="#${p.id}" class="row ${p === resume ? "here" : ""}"><span class="dot" aria-hidden="true">${done(p) ? "✓" : journal.entries[p.id] ? "◐" : "○"}</span>
 <span>${local(p.title)}${done(p) ? `<small> · ${stage(p)}</small>` : ""}</span>
 ${challenges.includes(p) ? `<small class="challenge">${t("Challenge", "Défi")}</small>` : "<b>›</b>"}</a>`,
   )
   .join("")}</section>`;
   })
   .join("")}</div></div>
 <aside class="rail">
 <section><div class="rail-title"><h2>${t("Today’s review", "Révisions du jour")}</h2><b>${due.length}</b></div>
 ${due.length ? due.map((p) => `<a class="review-link" href="#review/${p.id}">${local(p.title)} →</a>`).join("") : `<p>${Number.isFinite(nextDue) ? t("Next review on ", "Prochaine révision le ") + new Date(nextDue).toLocaleDateString(journal.language, { day: "numeric", month: "long" }) : t("Finish a problem to schedule a fresh attempt. Hinted solutions return sooner.", "Terminez un exercice pour planifier une révision. Avec un indice, la révision arrive plus tôt.")}</p>`}
 </section>
 <section class="daily"><p class="kicker">${t("Daily puzzle", "Défi du jour")}</p><h2>${local(daily.title)}</h2><p>${local(daily.goal)}</p>
 <a href="#${done(daily) ? "review/" : ""}${daily.id}">${t("Try the puzzle", "Essayer le défi")} →</a></section>
 <section><h2>${t("Last 7 days", "7 derniers jours")}</h2>
 <dl>${[
   [t("Problems solved", "Exercices réussis"), passed.size],
   [
     t("Without hints", "Sans indice"),
     new Set(
       attempts
         .filter((a) => a.success && !a.helped && !a.review)
         .map((a) => a.id),
     ).size,
   ],
   [t("Reviews passed", "Révisions réussies"), reviews.size],
 ]
   .map(([label, n]) => `<div><dt>${label}</dt><dd>${n}</dd></div>`)
   .join("")}</dl></section>
 <section class="quick"><h2>${t("Algorithme guide", "Guide Algorithme")}</h2><p>${t("Look up a keyword or run a short example while you practice.", "Cherchez un mot-clé ou exécutez un exemple pendant un exercice.")}</p><button class="plain" id="course">${t("Browse examples", "Parcourir les exemples")} →</button></section></aside></div>`;
  get("course").onclick = () => openGuide();
}
function route() {
  view?.dispose();
  view = undefined;

  const hash = location.hash.slice(1);
  const review = hash.startsWith("review/");
  const item = problems.find((p) => p.id === (review ? hash.slice(7) : hash));
  if (!item) {
    dashboard();
    return;
  }
  const topic = belongs(item);
  const related = relatedTo(
    "practice",
    item.id,
    "",
    new URLSearchParams(location.search).get("lesson"),
  );
  const foundation = problems.find((p) => p.id === foundations[topic.id]);
  journal.entries[item.id] ??= { hints: 0, reviews: 0 };
  if (!review) journal.last = item.id;
  persist();
  app.innerHTML = `<div class="crumbs"></div><div id="lesson"></div><div id="continue" hidden></div><div id="related"></div>`;
  function translate() {
    document.title = local(item!.title) + " · Algorithme";
    app.querySelector(".crumbs")!.innerHTML =
      `<a href="#map">← ${t("Skill map", "Carte des compétences")}</a><span>${local(topic.title)}</span>
   ${review ? `<strong>${t("Review", "Révision")}</strong>` : ""}
   ${item !== topic.items.at(-1) ? `<a class="jump" href="#${topic.items.at(-1)!.id}">${t("Jump to challenge", "Aller au défi")} →</a>` : ""}`;
    if (foundation && !done(foundation)) {
      const link = document.createElement("a");
      link.href = "#" + foundation.id;
      link.textContent =
        t("Useful first · ", "À revoir · ") + local(foundation.title);
      app.querySelector(".crumbs span")!.after(link);
    }
    if (related) {
      const target = get("related");
      target.setAttribute("aria-busy", "true");
      target.textContent = t(
        "Loading related activities…",
        "Chargement des activités associées…",
      );
      void import("./destinations.js")
        .then(({ destinations }) => {
          if (target.isConnected)
            target.innerHTML = destinations(related, "practice", done(item!));
        })
        .catch(() => {
          target.textContent = t(
            "Related activities unavailable. ",
            "Activités associées indisponibles. ",
          );
          const back = document.createElement("a");
          back.href = "./learn.html";
          back.textContent = t("Learn", "Apprendre");
          target.append(back);
        })
        .finally(() => target.removeAttribute("aria-busy"));
    }
    const next = problems[problems.indexOf(item!) + 1];
    get("continue").innerHTML =
      `<a href="#map">← ${t("Skill map", "Carte des compétences")}</a>${next && !review ? `<a href="#${next.id}">${local(next.title)} →</a>` : ""}`;
  }
  translate();
  function complete() {
    get("continue").hidden = false;
    const more = get("related").querySelector("details");
    if (more) more.open = true;
  }
  if (done(item) && !review) complete();
  const lesson =
    item.id === "find9"
      ? binary(get("lesson"), review, complete)
      : practice(get("lesson"), item, review, complete);
  view = {
    dispose: lesson.dispose,
    translate() {
      translate();
      lesson.translate();
    },
  };
}
mountNavigation("practice", () => {
  if (view) view.translate();
  else dashboard();
});
window.addEventListener("hashchange", () => {
  route();
  finishNavigation(app);
});
route();
