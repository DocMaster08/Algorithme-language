import { t, local, journal } from "../learn/journal.js";
import { type Track } from "../learn/basics/course.js";
import { user } from "../../account/client.js";
import {
  publicId,
  isPublic,
  publications,
  reports,
  resolveReport,
  offline,
  type PublicationStatus,
} from "./community-api.js";
import { el, action, reviewPublication } from "./publication.js";
import { catalog } from "./catalog.js";

export const sections = {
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
export const publicationStates = (): Record<PublicationStatus, string> => ({
  pending: t("Pending", "En attente"),
  published: t("Published", "Publié"),
  rejected: t("Rejected", "Refusé"),
  returned: t("Changes requested", "À corriger"),
  withdrawn: t("Withdrawn", "Retiré"),
  hidden: t("Unpublished", "Dépublié"),
});
export function communityLink(
  track: Track,
  section: keyof typeof sections | "community" = "community",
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
  requested?: string,
) {
  const view = sections[section];
  document.title = labels()[section] + " · Algorithme";
  root.innerHTML = `<header class="request-head"><h1 tabindex="-1">${labels()[section]}</h1><p>${view === "mine" ? t("Propose a saved exercise from My exercises. Follow its status and read feedback here.", "Propose un défi depuis Mes exercices. Suis son état et consulte les retours ici.") : view === "queue" ? t("Check each solution and its tests before publishing.", "Vérifie chaque solution et ses tests avant publication.") : t("Review issues reported by learners.", "Examine les problèmes signalés par les élèves.")}</p></header>
  <nav class="community-tabs" aria-label="${t("Moderation", "Modération")}"></nav>
  <section class="community-list"><p role="status">${t("Loading…", "Chargement…")}</p></section>`;
  const nav = root.querySelector(".community-tabs")!,
    body = root.querySelector<HTMLElement>(".community-list")!;
  function tabs(admin: boolean) {
    nav.replaceChildren();
    for (const key of Object.keys(sections) as (keyof typeof sections)[]) {
      if (
        key === "requests" ||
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
  if (!user) {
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
          publicationStates()[item.status],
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
      if (view === "mine" && requested === item.id) {
        history.replaceState(null, "", "#" + track + "/requests");
        reviewPublication(root, item, false, reload);
      }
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
