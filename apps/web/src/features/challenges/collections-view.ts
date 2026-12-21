import { local, t } from "../learn/journal.js";
import type { Track } from "../learn/basics/course.js";
import {
  collectionPrefix,
  saveCollection,
  type Collection,
} from "./collections.js";
import { newId, persistent, forget } from "./storage.js";
import type { Sheet } from "./library.js";
import { exportSheet, importSheet, maxBundleSize } from "./transfer.js";
import { example } from "./example.js";
import { recoveries, recoveryPrefix } from "./recovery.js";

function action(text: string, click: () => void) {
  const button = document.createElement("button");
  button.className = "plain";
  button.textContent = text;
  button.onclick = click;
  return button;
}

function edit(
  root: HTMLElement,
  sheets: Sheet[],
  reload: () => void,
  sheet?: Sheet,
) {
  const c: Collection = structuredClone(
    sheet?.collection ?? {
      id: newId(),
      name: "",
      created: Date.now(),
      items: sheet?.items.map(({ id }) => ({ id, needs: [] })) ?? [],
    },
  );
  const available = sheets
    .filter((s) => !s.collection || s.collection.id === c.id)
    .flatMap((s) => s.items);
  const byId = new Map(available.map((i) => [i.id, i.definition]));
  const modal = document.createElement("dialog");
  modal.className = "local-import collection-editor";
  modal.setAttribute("aria-labelledby", "collection-title");
  modal.innerHTML = `<header><h2 id="collection-title">${t("Organize a collection", "Organiser une collection")}</h2><button class="close" aria-label="${t("Close", "Fermer")}">×</button></header>
 <label>${t("Collection name", "Nom de la collection")}<input id="collection-name" maxlength="100" required></label>
 <p>${t("Choose exercises from one study level. Tick earlier routines that must be called in a later answer. Removing a question keeps its draft and history.", "Choisis les exercices d’un même cursus. Coche les modules précédents à appeler dans chaque réponse. Retirer une question conserve son brouillon et ses essais.")}</p>
 <label>${t("Add a saved exercise", "Ajouter un exercice enregistré")}<select></select></label>
 <ol></ol><p role="status"></p><footer></footer>`;
  root.append(modal);
  modal.onclose = () => modal.remove();
  modal.querySelector<HTMLButtonElement>(".close")!.onclick = () =>
    modal.close();
  const name = modal.querySelector("input")!;
  name.value = c.name;
  const pick = modal.querySelector("select")!;
  const error = modal.querySelector("[role=status]")!;
  const list = modal.querySelector("ol")!;
  function draw() {
    pick.replaceChildren(
      new Option(t("Choose a question…", "Choisir une question…"), ""),
    );
    const level = byId.get(c.items[0]?.id ?? "")?.track;
    for (const { definition: d, id } of available) {
      if ((!level || level === d.track) && !c.items.some((i) => i.id === id))
        pick.add(
          new Option(
            { course: "3ème", bac: "Bac", fac: "Fac" }[d.track] +
              " · " +
              local(d.title),
            id,
          ),
        );
    }
    pick.disabled = pick.length === 1;
    list.replaceChildren();
    c.items.forEach((item, index) => {
      const li = document.createElement("li");
      const title = local(byId.get(item.id)!.title);
      const line = document.createElement("div");
      const label = document.createElement("strong");
      label.textContent = "Q" + (index + 1) + " · " + title;
      line.append(label);
      for (const step of [-1, 1]) {
        const other = c.items[index + step];
        const move = action(step === 1 ? "↓" : "↑", () => {
          if (!other) return;
          c.items.splice(index, 1);
          c.items.splice(index + step, 0, item);
          draw();
        });
        move.disabled =
          !other ||
          other.needs.includes(item.id) ||
          item.needs.includes(other.id);
        move.setAttribute(
          "aria-label",
          (step === 1 ? t("Move down", "Descendre") : t("Move up", "Monter")) +
            " · " +
            title,
        );
        line.append(move);
      }
      line.append(
        action(t("Remove", "Retirer"), () => {
          c.items.splice(index, 1);
          for (const other of c.items)
            other.needs = other.needs.filter((n) => n !== item.id);
          draw();
        }),
      );
      li.append(line);
      c.items.slice(0, index).forEach(({ id }, i) => {
        const name = byId.get(id)!.routine;
        if (!name) return;
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = item.needs.includes(id);
        input.onchange = () => {
          if (input.checked) item.needs.push(id);
          else item.needs = item.needs.filter((n) => n !== id);
          draw();
        };
        const option = document.createElement("label");
        option.append(
          input,
          t(" Use Q", " Utiliser Q") + (i + 1) + " · " + name,
        );
        li.append(option);
      });
      list.append(li);
    });
  }
  pick.onchange = () => {
    if (pick.value) c.items.push({ id: pick.value, needs: [] });
    draw();
  };
  const submit = action(
    t("Save collection", "Enregistrer la collection"),
    async () => {
      if (!name.reportValidity() || !name.value.trim() || !c.items.length) {
        error.textContent = t(
          "Add a name and at least one exercise.",
          "Ajoute un nom et au moins un exercice.",
        );
        return;
      }
      submit.disabled = true;
      c.name = name.value;
      try {
        await saveCollection(c, [...byId.values()]);
        modal.close();
        reload();
      } catch {
        submit.disabled = false;
        error.textContent = t(
          "Could not save. Choose up to 100 questions with distinct linked routine names.",
          "Enregistrement impossible. Choisis au maximum 100 questions et des noms de modules liés distincts.",
        );
      }
    },
  );
  submit.className = "primary";
  const footer = modal.querySelector("footer")!;
  if (sheet?.collection)
    footer.append(
      action(t("Ungroup", "Dissocier"), async () => {
        if (
          !confirm(
            t(
              "Remove the collection and links? All exercises and work stay saved.",
              "Retirer la collection et les liens ? Tes exercices et ton travail seront conservés.",
            ),
          )
        )
          return;
        await forget(collectionPrefix + c.id);
        modal.close();
        reload();
      }),
    );
  footer.append(submit);
  draw();
  modal.showModal();
}

export function collectionTools(
  root: HTMLElement,
  track: Track,
  sheets: Sheet[],
  reload: () => void,
  signal: AbortSignal,
) {
  const tools = document.createElement("section");
  tools.className = "collection-tools";
  root.querySelector(".library-list")!.before(tools);
  if (!persistent()) {
    tools.textContent = t(
      "IndexedDB is unavailable. Collections, recovery and attempt history need browser storage.",
      "IndexedDB est indisponible. Les collections, la récupération et l’historique nécessitent le stockage du navigateur.",
    );
    return;
  }
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  const file = document.createElement("input");
  file.type = "file";
  file.accept = ".json,application/json";
  file.hidden = true;
  const create = action(t("New collection", "Nouvelle collection"), () =>
    edit(root, sheets, reload),
  );
  create.disabled = !sheets.some((s) => !s.collection);
  const load = action(t("Import collection", "Importer une collection"), () =>
    file.click(),
  );
  const demo = action(
    t("Try a connected example", "Essayer une série liée"),
    () => start(),
  );
  async function start(selected?: File) {
    demo.disabled = load.disabled = create.disabled = true;
    status.textContent = t(
      "Checking exercises and saved solutions…",
      "Vérification des exercices et des solutions enregistrées…",
    );
    try {
      if (selected && selected.size > maxBundleSize) throw Error("size");
      const data = selected
        ? JSON.parse(await selected.text())
        : example(
            track,
            t("The gap between squares", "L’écart entre deux carrés"),
          );
      const c = await importSheet(data, signal);
      if (signal.aborted) return;
      if (selected) reload();
      else location.hash = track + "/" + c.items[0]!.id;
    } catch {
      status.textContent = t(
        "Could not import. Check the collection format, links and tests (10 MB maximum). No exercises were replaced.",
        "Import impossible. Vérifie le format, les liens et les tests (10 Mo maximum). Aucun exercice remplacé.",
      );
      demo.disabled = load.disabled = false;
      create.disabled = !sheets.some((s) => !s.collection);
    }
  }
  file.onchange = () => {
    if (file.files?.[0]) void start(file.files[0]);
    file.value = "";
  };
  if (!create.disabled) tools.append(create);
  tools.append(file, load, demo, status);
  for (const record of recoveries()) {
    const card = document.createElement("div");
    card.className = "recovery";
    const title = document.createElement("strong");
    title.textContent =
      t("Unfinished generation", "Génération inachevée") +
      " · " +
      new Date(record.time).toLocaleString();
    const text = document.createElement("p");
    text.textContent = record.text.slice(0, 140);
    card.append(
      title,
      text,
      action(t("Resume generation", "Reprendre la génération"), async () => {
        const { openAssistant } = await import("./assistant.js");
        if (signal.aborted) return;
        const dialog = openAssistant(root, record.track, record);
        dialog.addEventListener("close", () => {
          if (!signal.aborted) reload();
        });
      }),
      action(t("Discard", "Supprimer"), async () => {
        if (
          !confirm(
            t(
              "Discard this saved paste and reply? Checked exercises will remain.",
              "Supprimer cet énoncé et sa réponse ? Les exercices vérifiés seront conservés.",
            ),
          )
        )
          return;
        await forget(recoveryPrefix + record.id);
        card.remove();
      }),
    );
    tools.append(card);
  }
  return (header: HTMLElement, sheet: Sheet) => {
    if (sheet.collection)
      header.querySelector("h2")!.textContent = sheet.collection.name;
    if (!sheet.created) return;
    const buttons = document.createElement("span");
    buttons.className = "collection-actions";
    buttons.append(
      action(
        sheet.collection
          ? t("Edit links", "Modifier les liens")
          : t("Organize", "Organiser"),
        () => edit(root, sheets, reload, sheet),
      ),
      action(t("Export with history", "Exporter avec historique"), async () => {
        try {
          const blob = new Blob([await exportSheet(sheet)], {
            type: "application/json",
          });
          if (blob.size > maxBundleSize) throw Error("size");
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = (sheet.collection?.name ?? "exercises") + ".json";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        } catch {
          status.textContent = t(
            "Export failed. Collections must fit in 10 MB.",
            "Échec de l’export. Limite de 10 Mo par collection.",
          );
        }
      }),
    );
    header.append(buttons);
  };
}
