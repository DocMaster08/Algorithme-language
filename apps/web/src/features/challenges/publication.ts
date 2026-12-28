import { challengeSchema, type Definition } from "@algo/challenge-engine";
import { t, local } from "../learn/journal.js";
import { chapters } from "../learn/basics/outline.js";
import { catalog } from "./catalog.js";
import { validate } from "./local.js";
import {
  decide,
  definition,
  publications,
  publicId,
  submit,
  sendReport,
  type Summary,
  type Decision,
} from "./community-api.js";
import { similarities, meetsQuality } from "./similarity.js";

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text = "",
  style = "",
) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (style) node.className = style;
  return node;
}
export function action(label: string, handler: () => void, style = "plain") {
  const b = el("button", label, style);
  b.type = "button";
  b.onclick = handler;
  return b;
}
function dialog(root: HTMLElement, title: string) {
  const panel = el("dialog", "", "local-import community-modal");
  const lifetime = new AbortController();
  const header = el("header");
  const close = action("×", () => panel.close(), "close");
  close.ariaLabel = t("Close", "Fermer");
  header.append(el("h2", title), close);
  const body = el("section"),
    footer = el("footer"),
    info = el("p");
  info.setAttribute("role", "status");
  panel.ariaLabel = title;
  panel.append(header, body, info, footer);
  root.append(panel);
  panel.onclose = () => {
    lifetime.abort();
    panel.remove();
  };
  panel.showModal();
  async function run(job: () => Promise<void>) {
    if (panel.hasAttribute("aria-busy")) return;
    panel.setAttribute("aria-busy", "true");
    footer.inert = true;
    info.textContent = t("Checking…", "Vérification…");
    try {
      await job();
    } catch (e) {
      info.textContent =
        e instanceof Error && e.name !== "ZodError"
          ? e.message
          : t("Invalid exercise definition.", "Définition de défi invalide.");
    } finally {
      panel.removeAttribute("aria-busy");
      footer.inert = false;
    }
  }
  return { panel, body, info, footer, signal: lifetime.signal, run };
}
function preview(d: Definition) {
  const box = el("div", "", "community-preview");
  const chapter = chapters.find(
    (c) => c.track === d.track && c.part === d.part,
  );
  box.append(
    el(
      "small",
      d.track.toUpperCase() +
        " · " +
        (chapter ? local(chapter.title) : d.part) +
        " · " +
        [t("Easy", "Facile"), t("Medium", "Moyen"), t("Hard", "Difficile")][
          d.difficulty - 1
        ],
    ),
  );
  for (const i of [0, 1] as const) {
    const text = el("section");
    text.lang = i ? "fr" : "en";
    text.append(
      el("strong", (i ? "FR · " : "EN · ") + d.title[i]),
      el("p", d.prompt[i]),
      el("strong", i ? "Explication" : "Explanation"),
      el("p", d.explanation[i]),
    );
    box.append(text);
  }
  const tests = el("details");
  tests.append(
    el(
      "summary",
      t("Tests and method requirements", "Tests et méthodes demandées"),
    ),
    el(
      "pre",
      JSON.stringify(
        {
          mode: d.mode,
          routine: d.routine,
          methods: d.methods,
          cases: d.cases,
          generation: d.generation,
        },
        null,
        2,
      ),
    ),
  );
  box.append(
    el("strong", t("Reference solution", "Solution de référence")),
    el("pre", d.solution),
    tests,
  );
  return box;
}

async function inspect(
  d: Definition,
  body: HTMLElement,
  signal: AbortSignal,
  review?: Summary,
) {
  body.append(preview(d));
  const validation = await validate(d, signal);
  if (!validation || signal.aborted) return false;
  const inputs = validation.cases.map((c) => c[0]);
  const examples = el("details", "", "checked-tests");
  examples.append(
    el(
      "summary",
      t(
        "See checked inputs and results",
        "Voir les entrées et résultats vérifiés",
      ),
    ),
  );
  for (const [i, [input, output]] of validation.cases.entries()) {
    examples.append(
      el("small", t("Case ", "Cas ") + (i + 1)),
      el("pre", input + "\n→ " + output),
    );
  }
  body.append(examples);
  const quality = meetsQuality(d, inputs);
  body.append(
    el(
      "p",
      quality
        ? "✓ " +
            inputs.length +
            t(
              " reference tests passed · Method checks passed",
              " tests de référence réussis · Méthode vérifiée",
            )
        : t(
            "Use titles of 3–120 characters and prompts and explanations of at least 12 characters in both languages. Include two distinct worked inputs and three distinct tests in total.",
            "Prévois des titres de 3 à 120 caractères, des énoncés et explications de 12 caractères minimum dans chaque langue, deux exemples distincts et trois entrées de test différentes au total.",
          ),
      quality ? "check-good" : "check-warn",
    ),
  );
  const lists = await Promise.all([
    publications("public", signal),
    ...(review ? [publications("queue", signal)] : []),
  ]);
  const matches = similarities(d, [
    ...catalog,
    ...lists
      .flatMap((l) => l.items)
      .filter((i) => i.id !== review?.id)
      .map((i) => ({ ...i, id: publicId(i.id) })),
  ]);
  if (!matches.length)
    body.append(
      el(
        "p",
        t(
          "No close match found in the catalog or community.",
          "Aucun défi proche dans le catalogue ou la communauté.",
        ),
        "check-good",
      ),
    );
  for (const match of matches) {
    const { item, exact, sameAnswer, overlap } = match;
    const pending = lists[1]?.items.some((p) => publicId(p.id) === item.id);
    const note = el("details", "", "check-warn");
    note.open = exact;
    const reason = exact
      ? sameAnswer
        ? t("Same solution", "Même solution")
        : t("Same prompt", "Même énoncé")
      : Math.round(overlap * 100) + t("% word overlap", " % de mots communs");
    note.append(
      el("summary", reason + " · " + local(item.title)),
      el("p", local(item.prompt)),
    );
    if (pending)
      note.append(
        el("strong", t("Also awaiting review", "Également en attente")),
      );
    else {
      const link = el(
        "a",
        t("Compare in new tab ↗", "Comparer dans un autre onglet ↗"),
      );
      link.href = "#" + item.track + "/" + item.id;
      link.target = "_blank";
      link.rel = "noopener";
      note.append(link);
    }
    body.append(note);
  }
  return quality && !matches.some((m) => m.exact);
}

// Only a standalone definition is submitted. Do not send the local key,
// accompanying questions, paste, learner draft, or any grading history.
export function requestPublication(
  root: HTMLElement,
  source: Definition,
  done: () => void,
  edit = false,
) {
  const { panel, body, info, footer, signal, run } = dialog(
    root,
    t("Request publication", "Proposer un défi"),
  );
  const editor = el("textarea");
  editor.ariaLabel = t("Exercise JSON", "JSON du défi");
  editor.rows = 12;
  editor.value = JSON.stringify(
    { ...source, id: "submission", revision: 1 },
    null,
    2,
  );
  function editJson() {
    body.replaceChildren(
      el(
        "p",
        t(
          "Edit this standalone copy. Changes here leave your private exercise intact.",
          "Modifie cette copie autonome. Ton exercice privé reste intact.",
        ),
      ),
      editor,
    );
    info.textContent = "";
    footer.replaceChildren(
      action(
        t("Check and preview", "Vérifier et prévisualiser"),
        check,
        "primary",
      ),
    );
  }
  function check() {
    void run(async () => {
      const d = challengeSchema.parse(JSON.parse(editor.value));
      d.id = "submission";
      d.revision = 1;
      body.replaceChildren(
        el(
          "p",
          t(
            "Review both languages, the reference and tests below. If approved, anyone can see them. Your attempts, other questions and original paste stay private.",
            "Vérifie les deux langues, la solution et les tests. Après validation, tout le monde pourra les consulter. Tes essais, les autres questions et le texte collé restent privés.",
          ),
        ),
      );
      footer.replaceChildren(
        action(t("Edit copy", "Modifier la copie"), editJson),
      );
      const valid = await inspect(d, body, signal);
      if (signal.aborted) return;
      info.textContent = "";
      if (!valid) {
        info.textContent = t(
          "Resolve the checks above before submitting.",
          "Corrige les points indiqués avant l’envoi.",
        );
        return;
      }
      const permission = el("label", "", "community-consent");
      const agree = el("input");
      agree.type = "checkbox";
      permission.append(
        agree,
        t(
          "I have permission to share this exercise, removed personal data and checked that it works on its own.",
          "J’ai le droit de partager ce défi, j’ai supprimé les données personnelles et vérifié qu’il fonctionne seul.",
        ),
      );
      body.append(permission);
      const send = action(
        t("Send for review", "Envoyer pour validation"),
        () =>
          run(async () => {
            if (!agree.checked) return;
            await submit(d);
            if (!panel.open) return;
            body.replaceChildren(
              el(
                "p",
                t(
                  "Request submitted. Follow its status in My requests. Your exercise stays private until approval.",
                  "Proposition envoyée. Suis son état dans Mes demandes. Ton exercice reste privé jusqu’à sa validation.",
                ),
              ),
            );
            info.textContent = "";
            footer.replaceChildren(
              action(
                t("My requests", "Mes demandes"),
                () => {
                  panel.close();
                  done();
                },
                "primary",
              ),
            );
          }),
        "primary",
      );
      send.disabled = true;
      agree.onchange = () => {
        send.disabled = !agree.checked;
      };
      footer.append(send);
    });
  }
  if (edit) editJson();
  else check();
}

export function reviewPublication(
  root: HTMLElement,
  item: Summary,
  admin: boolean,
  reload: () => void,
) {
  const { panel, body, info, footer, signal, run } = dialog(
    root,
    admin
      ? t("Review submission", "Examiner la proposition")
      : t("My request", "Ma demande"),
  );
  const feedback = el("textarea");
  feedback.placeholder = t(
    "Explain your decision to the author",
    "Explique ta décision à l’auteur",
  );
  feedback.maxLength = 1000;
  feedback.rows = 3;
  feedback.ariaLabel = feedback.placeholder;
  function control(label: string, decision: Decision, primary = false) {
    return action(
      label,
      () =>
        run(async () => {
          const note = feedback.value.trim();
          if (admin && decision !== "published" && note.length < 5) {
            info.textContent = t(
              "Give the author a reason first.",
              "Indique d’abord un motif à l’auteur.",
            );
            return;
          }
          if (!confirm(label + " · " + local(item.title) + "?")) {
            info.textContent = "";
            return;
          }
          await decide(item.id, decision, note);
          if (panel.open) {
            panel.close();
            reload();
          }
        }),
      primary ? "primary" : "plain",
    );
  }
  if (admin) {
    info.before(feedback);
    if (item.status === "published")
      footer.append(control(t("Unpublish", "Retirer du public"), "hidden"));
    else
      footer.append(
        control(t("Request changes", "Demander des corrections"), "returned"),
        control(t("Reject", "Refuser"), "rejected"),
      );
  } else if (item.status === "pending" || item.status === "published") {
    footer.append(
      control(
        item.status === "pending"
          ? t("Withdraw", "Annuler la demande")
          : t("Unpublish", "Retirer du public"),
        "withdrawn",
      ),
    );
  }
  void run(async () => {
    const d = await definition(item.id, true, signal);
    if (signal.aborted) return;
    if (!admin) {
      if (item.note) body.append(el("p", item.note, "check-warn"));
      body.append(preview(d));
      info.textContent = "";
      if (item.status !== "pending" && item.status !== "published")
        footer.append(
          action(
            t("Revise and resubmit", "Corriger et renvoyer"),
            () => {
              panel.close();
              requestPublication(root, d, reload, true);
            },
            "primary",
          ),
        );
      return;
    }
    const valid = await inspect(d, body, signal, item);
    if (signal.aborted) return;
    if (valid && item.status === "pending") {
      info.textContent = t(
        "Compare similar questions. Check permissions, privacy, translations and expected answers before publishing.",
        "Compare les questions proches. Vérifie les droits, la confidentialité, les traductions et les réponses avant publication.",
      );
      footer.append(
        control(
          t("Approve and publish", "Valider et publier"),
          "published",
          true,
        ),
      );
    } else
      info.textContent = valid
        ? ""
        : t(
            "Publication blocked by quality or duplicate checks.",
            "Publication bloquée par les contrôles de qualité ou de doublons.",
          );
  });
}

export function reportChallenge(root: HTMLElement, track: string, id: string) {
  const { body, footer, info, run, panel } = dialog(
    root,
    t("Report an issue", "Signaler un problème"),
  );
  const reason = el("textarea");
  reason.rows = 5;
  reason.maxLength = 1000;
  reason.ariaLabel = t("Problem description", "Description du problème");
  body.append(
    el(
      "p",
      t(
        "Describe the error and, if possible, an input that reproduces it. Leave out personal data. Only moderators will see this report.",
        "Décris l’erreur et, si possible, une entrée pour la reproduire. Évite les données personnelles. Seuls les modérateurs verront ce signalement.",
      ),
    ),
    reason,
  );
  footer.append(
    action(
      t("Send report", "Envoyer le signalement"),
      () =>
        run(async () => {
          if (reason.value.trim().length < 5) {
            info.textContent = t(
              "Describe the issue in at least five characters.",
              "Décris le problème en cinq caractères minimum.",
            );
            return;
          }
          await sendReport(track, id, reason.value.trim());
          body.replaceChildren(
            el(
              "p",
              t(
                "Report sent to the moderators.",
                "Signalement envoyé aux modérateurs.",
              ),
            ),
          );
          info.textContent = "";
          footer.replaceChildren(
            action(t("Close", "Fermer"), () => panel.close()),
          );
        }),
      "primary",
    ),
  );
  reason.focus();
}
