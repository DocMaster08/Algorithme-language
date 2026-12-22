import { t, local, journal } from "../learn/journal.js";
import { chapters, type Track } from "../learn/basics/course.js";
import { user } from "../../account/client.js";
import {
  publicId,
  isPublic,
  publications,
  reports,
  resolveReport,
  offline,
  type Summary,
  type PublicationStatus,
} from "./community-api.js";
import { el, action, reviewPublication } from "./publication.js";
import { catalog } from "./catalog.js";
import { savedState } from "./progress.js";
import { searchable } from "./library.js";

export const sections = {
  community: "public",
  requests: "mine",
  moderation: "queue",
  reports: "reports",
} as const;
const labels = () => ({
  community: t("Community", "Communauté"),
  requests: t("My requests", "Mes demandes"),
  moderation: t("Review queue", "À valider"),
  reports: t("Reports", "Signalements"),
});
const states = (): Record<PublicationStatus, string> => ({
  pending: t("Pending", "En attente"),
  published: t("Published", "Publié"),
  rejected: t("Rejected", "Refusé"),
  returned: t("Changes requested", "À corriger"),
  withdrawn: t("Withdrawn", "Retiré"),
  hidden: t("Unpublished", "Dépublié"),
});
export function communityLink(
  track: Track,
  section: keyof typeof sections = "community",
) {
  const a = el("a", labels()[section], "community-link");
  a.href = "#" + track + "/" + section;
  return a;
}

export async function showCommunity(
  root: HTMLElement,
  track: Track,
  section: keyof typeof sections,
  signal: AbortSignal,
  reload: () => void,
  tracks: Record<Track, string>,
) {
  const view = sections[section];
  document.title = labels()[section] + " · Algorithme";
  root.innerHTML = `<div class="crumb-line"><a href="#${track}">← ${t("All challenges", "Tous les défis")}</a><a href="#${track}/library">${t("My exercises", "Mes exercices")} →</a></div>
 <header class="challenge-hero community-hero"><div><h1 tabindex="-1">${t("Community challenges", "Défis de la communauté")}</h1><p>${t("Try exercises reviewed by moderators. Open My exercises to propose one of your own.", "Résous les défis validés par la modération. Pour proposer un défi, ouvre Mes exercices.")}</p></div></header>
 <nav class="community-tabs" aria-label="${t("Community", "Communauté")}"></nav>
 <section class="community-list"><p role="status">${t("Loading…", "Chargement…")}</p></section>`;
  const nav = root.querySelector("nav")!,
    body = root.querySelector<HTMLElement>(".community-list")!;
  function tabs(admin: boolean) {
    nav.replaceChildren();
    for (const key of Object.keys(sections) as (keyof typeof sections)[]) {
      if (
        (key === "requests" && !user) ||
        ((key === "moderation" || key === "reports") && !admin)
      )
        continue;
      const link = communityLink(track, key);
      if (key === section) link.setAttribute("aria-current", "page");
      nav.append(link);
    }
    if (!user)
      nav.append(
        action(t("Sign in to contribute", "Se connecter pour contribuer"), () =>
          document.querySelector<HTMLButtonElement>(".account-button")?.click(),
        ),
      );
  }
  tabs(false);
  if (!user && view !== "public") {
    body.replaceChildren();
    return;
  }
  try {
    if (view === "reports") {
      const result = await reports(signal);
      if (signal.aborted) return;
      tabs(result.moderator);
      body.replaceChildren();
      if (!result.items.length)
        body.append(
          el("p", t("No open reports.", "Aucun signalement en attente.")),
        );
      for (const report of result.items) {
        const row = el("article", "", "community-card");
        const a = el(
          "a",
          tracks[report.track] +
            " · " +
            (catalog.find((p) => p.id === report.target)?.title[
              journal.language === "en" ? 0 : 1
            ] ?? t("View reported challenge", "Voir le défi signalé")) +
            " ↗",
        );
        a.href = "#" + report.track + "/" + report.target;
        a.target = "_blank";
        a.rel = "noopener";
        row.append(
          a,
          el("p", report.reason),
          action(t("Mark resolved", "Marquer comme traité"), async () => {
            try {
              await resolveReport(report.id);
              if (!signal.aborted) reload();
            } catch {
              row.append(el("p", offline()));
            }
          }),
        );
        if (isPublic(report.target))
          row.append(
            action(
              t("Inspect or unpublish", "Examiner ou retirer"),
              async () => {
                try {
                  const result = await publications("public", signal);
                  const item = result.items.find(
                    (i) => publicId(i.id) === report.target,
                  );
                  if (signal.aborted) return;
                  if (item) reviewPublication(root, item, true, reload);
                  else reload();
                } catch {
                  row.append(el("p", offline()));
                }
              },
            ),
          );
        body.append(row);
      }
      return;
    }
    const { items, moderator } = await publications(view, signal);
    if (signal.aborted) return;
    tabs(moderator);
    body.replaceChildren();
    if (view === "public") {
      if (!items.length) {
        body.append(
          el(
            "h2",
            t("Be the first to propose a challenge", "Propose le premier défi"),
          ),
          el(
            "p",
            t(
              "Choose a saved exercise in My exercises, check the public preview and send it for review.",
              "Choisis un défi dans Mes exercices, vérifie l’aperçu public et envoie-le pour validation.",
            ),
          ),
        );
      } else
        browse(
          body,
          items,
          tracks,
          moderator
            ? (item) => reviewPublication(root, item, true, reload)
            : undefined,
        );
      return;
    }
    if (!items.length)
      body.append(
        el(
          "p",
          view === "mine"
            ? t(
                "No requests yet. Propose a challenge from My exercises.",
                "Aucune demande. Propose un défi depuis Mes exercices.",
              )
            : t(
                "All caught up. No pending requests.",
                "Aucune demande en attente.",
              ),
        ),
      );
    for (const item of items) {
      const row = el("article", "", "community-card");
      const meta = el(
        "small",
        tracks[item.track] +
          " · " +
          new Date(item.submitted).toLocaleDateString(journal.language) +
          " · " +
          states()[item.status],
      );
      row.append(
        meta,
        el("h3", local(item.title)),
        el("p", local(item.prompt)),
      );
      if (item.note) row.append(el("p", item.note, "check-warn"));
      row.append(
        action(
          view === "mine"
            ? t("View request", "Voir la demande")
            : t("Review", "Examiner"),
          () => reviewPublication(root, item, view === "queue", reload),
        ),
      );
      if (item.status === "published") {
        const link = el("a", t("Solve →", "Résoudre →"));
        link.href = "#" + item.track + "/" + publicId(item.id);
        row.append(link);
      }
      body.append(row);
    }
  } catch (e) {
    if (signal.aborted) return;
    body.replaceChildren(
      el(
        "p",
        e instanceof Error && e.name !== "ZodError" ? e.message : offline(),
      ),
      action(t("Retry", "Réessayer"), reload),
    );
  }
}
function browse(
  root: HTMLElement,
  items: Summary[],
  tracks: Record<Track, string>,
  manage?: (item: Summary) => void,
) {
  const filters = el("div", "", "filters");
  const search = el("input");
  search.type = "search";
  search.placeholder = search.ariaLabel = t(
    "Find a challenge…",
    "Cherche un défi…",
  );
  function select(label: string, options: string[]) {
    const field = el("select");
    field.ariaLabel = label;
    field.add(new Option(label, ""));
    options.forEach((text, i) => field.add(new Option(text, String(i + 1))));
    return field;
  }
  const levels = Object.keys(tracks) as Track[];
  const level = select(
    t("All levels", "Tous les cursus"),
    Object.values(tracks),
  );
  const difficulties = [
    t("Easy", "Facile"),
    t("Medium", "Moyen"),
    t("Hard", "Difficile"),
  ];
  const difficulty = select(
    t("All difficulties", "Toutes les difficultés"),
    difficulties,
  );
  const progress = select(t("All statuses", "Tous les statuts"), [
    t("Unsolved", "À résoudre"),
    t("Solved", "Résolu"),
  ]);
  filters.append(search, level, difficulty, progress);
  const results = el("div");
  root.append(filters, results);
  function update() {
    results.replaceChildren();
    for (const c of chapters) {
      if (level.value && levels[Number(level.value) - 1] !== c.track) continue;
      const group = el("section", "", "problem-set");
      const header = el("header");
      header.append(
        el("h2", tracks[c.track] + " · " + c.part + ". " + local(c.title)),
      );
      const list = el("div");
      for (const d of items) {
        if (
          d.part !== c.part ||
          d.track !== c.track ||
          (difficulty.value && Number(difficulty.value) !== d.difficulty)
        )
          continue;
        if (
          !searchable(
            [...d.title, ...d.prompt, local(c.title)].join(" "),
          ).includes(searchable(search.value))
        )
          continue;
        const id = publicId(d.id),
          state = savedState(id),
          solved = state === "solved";
        if (progress.value && (progress.value === "2") !== solved) continue;
        const a = el("a", "", "challenge-row " + state);
        a.href = "#" + d.track + "/" + id;
        const title = el("span", "", "row-name");
        title.append(el("i", solved ? "✓" : ""), el("strong", local(d.title)));
        a.append(
          title,
          el(
            "span",
            d.mode === "routine"
              ? t("Routine", "Module")
              : t("Program", "Programme"),
            "row-origin",
          ),
          el(
            "span",
            difficulties[d.difficulty - 1],
            "difficulty d" + d.difficulty,
          ),
          el(
            "span",
            {
              solved: t("Solved", "Résolu"),
              new: t("Not started", "À faire"),
              started: t("In progress", "En cours"),
              viewed: t("Solution viewed", "Solution vue"),
            }[state],
            "row-status",
          ),
          el("span", "→", "go"),
        );
        if (manage) {
          const line = el("div", "", "managed-challenge");
          const button = action(
            t("Manage", "Gérer"),
            () => manage(d),
            "community-tool",
          );
          button.ariaLabel = button.textContent + " · " + local(d.title);
          line.append(a, button);
          list.append(line);
        } else list.append(a);
      }
      if (list.childElementCount) {
        group.append(header, list);
        results.append(group);
      }
    }
    if (!results.childElementCount)
      results.append(
        el("p", t("No matching challenges.", "Aucun défi correspondant.")),
      );
  }
  filters.oninput = update;
  update();
}
