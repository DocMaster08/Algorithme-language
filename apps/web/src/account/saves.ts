import {
  forget,
  recoveryCopies,
  saveStatus,
  retryWrites,
} from "../features/challenges/storage.js";
import { t } from "../features/learn/journal.js";
import { labelAccount } from "./view.js";
import { status } from "./client.js";
import "./saves.css";

export function download(
  name: string,
  value: string,
  type = "application/json",
) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(
    new Blob([value], { type: type + ";charset=utf-8" }),
  );
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function action(label: string, run: () => void) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.onclick = run;
  return button;
}
function decoded(value: string) {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
// Show actual multi-line answers as editable text would appear. Keep the
// complete original available for export, including declaration tables.
function recoveredText(data: unknown) {
  const fields = new Map<string, string>();
  function visit(value: unknown, path: string, depth: number) {
    if (depth > 8 || fields.size >= 250 || !value || typeof value !== "object")
      return;
    for (const [key, item] of Object.entries(value)) {
      const label = path ? path + " / " + key : key;
      if (
        typeof item === "string" &&
        item &&
        (/^(draft|source|workshop|input|line|backup|definition|call)$/.test(
          key,
        ) ||
          /values$|original$|cells$/.test(path))
      )
        fields.set(label, item);
      else if (
        !["attemptsLog", "previous", "samples", "alternate"].includes(key)
      )
        visit(item, label, depth + 1);
    }
  }
  visit(data, "", 0);
  return fields;
}
function review() {
  const dialog = document.createElement("dialog");
  dialog.className = "work-dialog";
  dialog.setAttribute("aria-labelledby", "copies-title");
  const title = document.createElement("h2");
  title.id = "copies-title";
  title.textContent = t("Recovered versions", "Versions récupérées");
  const help = document.createElement("p");
  help.textContent = t(
    "Your current work stays open. Select a version to copy text or download the saved work.",
    "Ton travail actuel reste ouvert. Choisis une version pour copier du texte ou télécharger le travail enregistré.",
  );
  const select = document.createElement("select");
  select.ariaLabel = t("Saved version", "Version enregistrée");
  const copies = recoveryCopies();
  for (const row of copies)
    select.add(
      new Option(
        new Date(row.time).toLocaleString() +
          " · " +
          row.key.replace(/^algo\./, ""),
        row.id,
      ),
    );
  const preview = document.createElement("textarea");
  preview.readOnly = true;
  preview.ariaLabel = t("Saved work", "Travail enregistré");
  const current = () => copies[select.selectedIndex]!;
  const field = document.createElement("select");
  field.ariaLabel = t("Answer or program", "Réponse ou programme");
  const full = () => JSON.stringify(decoded(current().other), null, 2);
  const show = () => {
    const values = recoveredText(decoded(current().other));
    field.replaceChildren(
      ...[...values.keys()].map((label) => new Option(label, label)),
      new Option(t("Complete record", "Enregistrement complet"), ""),
    );
    field.hidden = !values.size;
    const choose = () => {
      preview.value = values.get(field.value) ?? full();
      preview.scrollTop = 0;
    };
    field.onchange = choose;
    choose();
  };
  select.onchange = show;
  show();
  const buttons = document.createElement("div");
  const message = document.createElement("p");
  message.role = "alert";
  buttons.append(
    action(t("Download", "Télécharger"), () =>
      download("algo-recovery.json", full()),
    ),
    action(t("Select text", "Sélectionner le texte"), () => {
      preview.focus();
      preview.select();
    }),
    action(t("Remove copy", "Supprimer la copie"), async () => {
      if (
        !confirm(
          t(
            "Remove this recovery copy permanently?",
            "Supprimer définitivement cette copie de secours ?",
          ),
        )
      )
        return;
      try {
        await forget(current().id);
        dialog.close();
        if (recoveryCopies().length) review();
      } catch {
        message.textContent = t(
          "Could not remove the copy.",
          "Suppression impossible.",
        );
      }
    }),
    action(t("Close", "Fermer"), () => dialog.close()),
  );
  dialog.append(title, help, select, field, preview, buttons, message);
  document.body.append(dialog);
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
}

export function mountSaves() {
  const bar = document.createElement("div");
  bar.className = "work-status";
  const note = document.createElement("span");
  note.role = "status";
  const error = document.createElement("span");
  error.role = "alert";
  const retry = action("", retryWrites);
  const backup = action("", () =>
    download(
      "algo-unsaved.json",
      JSON.stringify(
        saveStatus().failed.map(({ key, value }) => ({
          key,
          value: decoded(value),
        })),
        null,
        2,
      ),
    ),
  );
  const reload = action("", () => location.reload());
  const versions = action("", review);
  bar.append(note, error, retry, backup, versions, reload);
  document.querySelector(".top")!.after(bar);
  const guard = (e: BeforeUnloadEvent) => {
    e.preventDefault();
    e.returnValue = true;
  };
  let timer: number | undefined;
  function update() {
    labelAccount();
    const { external, failed, pending, unavailable } = saveStatus();
    const count = recoveryCopies().length;
    const problem = failed.length > 0 || unavailable;
    bar.classList.toggle("work-error", problem);
    retry.hidden = !problem;
    retry.disabled = unavailable && pending;
    backup.hidden = !failed.length;
    reload.hidden = !!failed.length || pending || !external;
    versions.hidden = !count;
    retry.textContent = t("Retry", "Réessayer");
    backup.textContent = t(
      "Download unsaved work",
      "Télécharger les modifications",
    );
    reload.textContent = t(
      "Load other tab’s changes",
      "Charger les modifications de l’autre onglet",
    );
    versions.textContent =
      t("Recovered versions", "Versions récupérées") + " (" + count + ")";
    const warning = failed.length
      ? t(
          "Changes not saved. Keep this tab open.",
          "Modifications non enregistrées. Garde cet onglet ouvert.",
        )
      : unavailable
        ? t(
            "Storage unavailable. Earlier work may be missing.",
            "Stockage indisponible. Des travaux peuvent manquer.",
          )
        : "";
    if (error.textContent !== warning) error.textContent = warning;
    window.clearTimeout(timer);
    const text = (value: string) => {
      if (note.textContent !== value) note.textContent = value;
    };
    if (problem) text("");
    else if (pending)
      timer = window.setTimeout(
        () => text(t("Saving…", "Enregistrement…")),
        250,
      );
    else if (status === "saved" && !document.querySelector(".playground"))
      text(t("Synced", "Synchronisé"));
    else text(t("Saved on this device", "Enregistré sur cet appareil"));
    if (failed.length || pending)
      window.addEventListener("beforeunload", guard);
    else window.removeEventListener("beforeunload", guard);
  }
  window.addEventListener("algo-save", update);
  window.addEventListener("algo-account", update);
  window.addEventListener("pageshow", update);
  update();
  return update;
}
