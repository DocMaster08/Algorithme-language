import { t } from "../learn/journal.js";
import {
  choices,
  connections,
  generateSample,
  defaultSettings,
  updateSample,
  isNumber,
  limit,
  paste,
  patterns,
  syncLinks,
  type Field,
  type Pattern,
} from "@algo/testing";

import type { ArgumentSample, ParameterInfo } from "@algo/core";
const patternNames: Record<Pattern, string> = {
  random: "Aléatoire",
  ascending: "Croissant",
  descending: "Décroissant",
  same: "Tous égaux",
  duplicates: "Avec doublons",
  almost: "Presque trié",
  identity: "Identité",
  symmetric: "Symétrique",
  diagonal: "Diagonale",
  upper: "Triangulaire supérieure",
  lower: "Triangulaire inférieure",
};
export function node<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text = "",
  className = "",
) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}
export function button(text: string, action: () => void) {
  const b = node("button", text, "lab-action");
  b.type = "button";
  b.onclick = action;
  return b;
}
function labeled(text: string, control: HTMLElement) {
  const label = node("label", text);
  label.append(control);
  return label;
}
function numberInput(value: number) {
  const input = node("input");
  input.type = "number";
  input.value = String(value);
  input.required = true;
  return input;
}

function sampleDialog(field: Field, bulk: boolean, update: () => void) {
  const p = field.parameter;
  const dialog = node("dialog", "", "sample-dialog");
  const form = node("form");
  const title =
    (bulk
      ? t("Paste values for ", "Coller les valeurs de ")
      : t("Generate values for ", "Générer les valeurs de ")) + p.name;
  dialog.ariaLabel = title;
  form.append(node("h3", title), node("small", p.type));
  const dims = field.shape.map((n, i) => {
    const input = numberInput(n);
    input.min = "0";
    input.max = String(limit(p, i));
    return input;
  });
  const pattern = node("select");
  const low = numberInput(field.settings.min),
    high = numberInput(field.settings.max);
  if (p.primitive === "REEL") low.step = high.step = "0.01";
  const unique = node("input");
  unique.type = "checkbox";
  unique.checked = field.settings.unique;
  const area = node("textarea");
  if (bulk) {
    const matrix = dims.length === 2;
    area.placeholder =
      p.members || p.item
        ? t(
            "Paste a record or an array of records",
            "Colle un enregistrement ou un tableau d’enregistrements",
          )
        : matrix
          ? "1 2 3\n4 5 6"
          : "12, 5, 8";
    area.rows = 7;
    area.required = true;
    area.spellcheck = false;
    form.append(
      labeled(
        p.members || p.item
          ? t(
              'Enter named fields, e.g. {nom: "Nour", note: 15}. Use brackets for multiple records.',
              'Nomme les champs, par exemple {nom: "Nour", note: 15}. Utilise des crochets pour plusieurs enregistrements.',
            )
          : t(
              "Separate values with spaces or commas. ",
              "Sépare les valeurs par des espaces ou des virgules. ",
            ) +
              (matrix
                ? t("Use a new line for each row. ", "Une ligne par rangée. ")
                : "") +
              t(
                "Quote text containing spaces.",
                "Mets le texte contenant des espaces entre guillemets.",
              ),
        area,
      ),
    );
  } else {
    const layout = node("div", "", "sample-options");
    dims.forEach((dim, i) =>
      layout.append(
        labeled(
          (dims.length === 1
            ? t("Length", "Longueur")
            : i
              ? t("Columns", "Colonnes")
              : t("Rows", "Lignes")) +
            " (max " +
            dim.max +
            ")",
          dim,
        ),
      ),
    );
    if (dims.length && p.primitive) {
      for (const id of choices(p))
        pattern.add(new Option(t(patterns[id], patternNames[id]), id));
      pattern.value = field.settings.pattern;
      form.append(labeled(t("Pattern", "Modèle"), pattern));
    }
    if (isNumber(p)) {
      layout.append(labeled("Minimum", low), labeled("Maximum", high));
    }
    form.append(layout);
    if (dims.length === 1 && isNumber(p))
      form.append(
        labeled(
          t("Distinct values only ", "Valeurs distinctes uniquement "),
          unique,
        ),
      );
  }
  const error = node("div", "", "lab-error");
  error.role = "alert";
  const actions = node("div", "", "sample-actions");
  const submit = node(
    "button",
    bulk ? t("Apply values", "Appliquer") : t("Generate", "Générer"),
    "button button-run",
  );
  actions.append(
    button(t("Cancel", "Annuler"), () => dialog.close()),
    submit,
  );
  form.append(error, actions);
  form.onsubmit = (event) => {
    event.preventDefault();
    try {
      if (bulk) updateSample(field, paste(p, area.value));
      else {
        const shape = dims.map((d) => d.valueAsNumber);
        const settings = {
          pattern: (pattern.value || "random") as Pattern,
          unique: unique.checked,
          min: low.valueAsNumber,
          max: high.valueAsNumber,
        };
        updateSample(field, generateSample(p, shape, settings));
        field.settings = settings;
      }
      dialog.close();
      update();
    } catch (e) {
      error.textContent = (e as Error).message;
    }
  };
  dialog.append(form);
  document.body.append(dialog);
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
}

export function paintFields(
  container: HTMLElement,
  fields: Field[],
  reset: () => void,
  fail: (message: string) => void,
) {
  container.replaceChildren();
  const scalars = new Map<Field, HTMLInputElement | HTMLSelectElement>();
  function refresh() {
    syncLinks(fields);
    reset();
    paintFields(container, fields, reset, fail);
  }
  function edit(
    f: Field,
    i: number,
    input: HTMLInputElement | HTMLSelectElement,
  ) {
    reset();
    f.cells[i] = input.value;
    syncLinks(fields);
    for (const [field, control] of scalars)
      if (field.link) control.value = field.cells[0]!;
  }
  function cell(f: Field, i: number, name: string) {
    const input =
      f.parameter.primitive === "BOOLEEN" ? node("select") : node("input");
    if (input instanceof HTMLSelectElement) {
      input.add(new Option("Vrai", "Vrai"));
      input.add(new Option("Faux", "Faux"));
      const literal = f.cells[i]!.toLowerCase();
      if (literal === "vrai" || literal === "faux")
        f.cells[i] = literal === "vrai" ? "Vrai" : "Faux";
      else input.add(new Option(f.cells[i], f.cells[i]));
    } else {
      input.spellcheck = false;
      input.autocomplete = "off";
      if (isNumber(f.parameter)) input.inputMode = "decimal";
    }
    if (f.parameter.primitive === "CHAINE" && f.shape.length)
      input.style.minWidth = "105px";
    input.value = f.cells[i]!;
    input.ariaLabel = name;
    input.disabled = !!f.link;
    input.oninput = () => edit(f, i, input);
    return input;
  }
  if (!fields.length)
    container.append(
      node(
        "small",
        t(
          "No arguments needed. Run the routine directly.",
          "Aucun argument requis. Exécute le module directement.",
        ),
      ),
    );
  for (const f of fields) {
    const p = f.parameter;
    const block = node("section", "", "sample-field");
    const heading = node("div", "", "sample-heading");
    const name = node("strong", (p.byReference ? "Var " : "") + p.name);
    heading.append(name, node("small", p.type));
    block.append(heading);
    container.append(block);
    if (structuredControls(f, block, heading, refresh, reset, fail)) continue;
    if (!f.shape.length) {
      block.classList.add("scalar");
      const control = cell(f, 0, p.name);
      scalars.set(f, control);
      const line = node("div", "", "sample-line");
      line.append(control);
      const options = connections(fields, p);
      if (options.length) {
        const select = node("select");
        select.ariaLabel = t("Source for ", "Source de ") + p.name;
        select.add(new Option(t("Manual", "Manuel"), ""));
        options.forEach((link, i) => {
          const prefix = {
            length: t("Length of ", "Longueur de "),
            rows: t("Rows of ", "Lignes de "),
            columns: t("Columns of ", "Colonnes de "),
            item: t("Item from ", "Élément de "),
          }[link.kind];
          select.add(
            new Option(prefix + fields[link.source]!.parameter.name, String(i)),
          );
          if (f.link?.kind === link.kind && f.link.source === link.source)
            select.value = String(i);
        });
        select.onchange = () => {
          if (select.value === "") delete f.link;
          else f.link = options[Number(select.value)]!;
          refresh();
        };
        line.append(select);
      }
      if (!f.link && isNumber(p))
        line.append(
          button(t("Range", "Intervalle"), () =>
            sampleDialog(f, false, refresh),
          ),
        );
      block.append(line);
      continue;
    }
    const actions = node("div", "", "field-actions");
    actions.append(
      button(t("Paste", "Coller"), () => sampleDialog(f, true, refresh)),
      button(t("Generate…", "Générer…"), () => sampleDialog(f, false, refresh)),
    );
    heading.append(actions);
    const scroll = node(
      "div",
      "",
      "sample-scroll" +
        (p.list ? " list-scroll" : "") +
        (p.list?.previous ? " double-list" : ""),
    );
    const table = node("table");
    table.ariaLabel = p.name + " values";
    const matrix = f.shape.length === 2;
    const width = f.shape.at(-1)!;
    const index = (axis: number, i: number) =>
      String(BigInt(p.bounds[axis]!.lower) + BigInt(i));
    if (f.cells.length) {
      const header = table.insertRow();
      if (matrix) header.append(node("th", ""));
      for (let i = 0; i < width; i++)
        header.append(node("th", index(matrix ? 1 : 0, i)));
      for (let r = 0; r < (matrix ? f.shape[0]! : 1); r++) {
        const row = table.insertRow();
        if (matrix) row.append(node("th", index(0, r)));
        for (let c = 0; c < width; c++) {
          const key = matrix ? index(0, r) + "," + index(1, c) : index(0, c);
          row
            .insertCell()
            .append(cell(f, r * width + c, p.name + "[" + key + "]"));
        }
      }
      scroll.append(table);
    } else
      scroll.append(
        node(
          "small",
          t(
            "Empty sample. Paste or generate values to fill it.",
            "Exemple vide. Colle ou génère des valeurs.",
          ),
        ),
      );
    scroll.addEventListener("paste", (event) => {
      const text = event.clipboardData?.getData("text")?.trim();
      if (
        !text ||
        !(/[\n\t,\[]/.test(text) || (isNumber(p) && /\s/.test(text)))
      )
        return;
      event.preventDefault();
      try {
        updateSample(f, paste(p, text));
        refresh();
      } catch (e) {
        fail((e as Error).message);
      }
    });
    block.append(scroll);
    if (
      !p.list &&
      !p.file &&
      !p.dynamic &&
      f.shape.some((n, i) => n !== limit(p, i))
    )
      block.append(
        node(
          "small",
          f.shape.join(" × ") +
            " " +
            (matrix ? t("matrix", "matrice") : t("values", "valeurs")) +
            t(
              " · Only the shown cells are initialized.",
              " · Seules les cases affichées sont initialisées.",
            ),
        ),
      );
  }
}

function structuredControls(
  f: Field,
  block: HTMLElement,
  heading: HTMLElement,
  refresh: () => void,
  reset: () => void,
  fail: (s: string) => void,
) {
  const p = f.parameter;
  const bulk = () => sampleDialog(f, true, refresh);
  const options = () => sampleDialog(f, false, refresh);
  if (p.pointer) {
    if (p.nilOnly) {
      heading.append(node("code", "nil"));
      return true;
    }
    const toggle = node("select", "", "pointer-state");
    toggle.ariaLabel = t("Pointer state for ", "État du pointeur ") + p.name;
    toggle.add(new Option(t("Allocated", "Alloué"), "value"));
    toggle.add(new Option("nil", "nil"));
    toggle.value = f.nil ? "nil" : "value";
    toggle.onchange = () => {
      f.nil = toggle.value === "nil";
      refresh();
    };
    heading.append(toggle);
    if (f.nil) {
      block.append(
        node(
          "small",
          t(
            "Empty pointer. Allocate it with Allouer before using ^.",
            "Pointeur vide. Utilise Allouer avant ^.",
          ),
        ),
      );
      return true;
    }
  }
  if (f.file) {
    const file = f.file;
    const line = node("div", "", "file-controls");
    const path = node("input");
    path.value = file.path;
    path.ariaLabel = t("Virtual path for ", "Chemin virtuel de ") + p.name;
    path.oninput = () => {
      file.path = path.value;
      reset();
    };
    const mode = node("select");
    mode.ariaLabel = t("Open mode for ", "Mode d’ouverture de ") + p.name;
    for (const [key, label] of Object.entries({
      read: t("Read", "Lecture"),
      append: t("Append", "Ajout"),
      write: t("Write", "Écriture"),
      closed: t("Closed", "Fermé"),
    }))
      mode.add(new Option(label, key));
    mode.value = file.mode;
    mode.onchange = () => {
      file.mode = mode.value as typeof file.mode;
      refresh();
    };
    line.append(
      labeled(t("Virtual file", "Fichier virtuel"), path),
      labeled(t("Start mode", "Mode initial"), mode),
    );
    block.append(
      line,
      node(
        "small",
        {
          read: t(
            "Ready to read from the beginning.",
            "Lecture depuis le début.",
          ),
          append: t(
            "Writes go to the end of the sample.",
            "Écriture à la fin de l’exemple.",
          ),
          write: t(
            "Starts empty. Writing replaces the sample contents.",
            "Le fichier est vidé à l’ouverture.",
          ),
          closed: t(
            "Call Ouvrir with this name inside the routine.",
            "Utilise Ouvrir avec ce nom dans le module.",
          ),
        }[file.mode],
      ),
    );
    if (p.file === "text") {
      const text = node("textarea", "", "file-text");
      text.ariaLabel = t("Text in ", "Texte de ") + p.name;
      text.rows = 4;
      text.value = f.cells[0]!;
      text.spellcheck = false;
      text.placeholder = t("Paste text here…", "Colle du texte ici…");
      text.oninput = () => {
        f.cells[0] = text.value;
        reset();
      };
      text.disabled = file.mode === "write";
      block.append(text);
      return true;
    }
  }
  if (p.dynamic || p.list || p.file === "data") {
    const tools = node("div", "", "sequence-tools");
    const label = p.list
      ? t("node", "nœud")
      : p.file
        ? t("record", "enregistrement")
        : t("cell", "case");
    const n = f.shape[0]!;
    const add = button("+ " + label, () => {
      try {
        if (p.item) f.children!.push(generateSample(p.item));
        else
          f.cells.push(
            generateSample(p, [1], { ...f.settings, pattern: "random" })
              .cells[0]!,
          );
        f.shape[0] = n + 1;
        refresh();
      } catch (e) {
        fail((e as Error).message);
      }
    });
    add.disabled = n >= limit(p, 0);
    const remove = button(t("− Last", "− Dernier"), () => {
      f.children?.pop();
      f.cells.pop();
      f.shape[0] = n - 1;
      refresh();
    });
    const clear = button(t("Empty", "Vider"), () => {
      f.cells.length = 0;
      if (f.children) f.children.length = 0;
      f.shape[0] = 0;
      refresh();
    });
    remove.disabled = clear.disabled = !n;
    tools.append(
      node(
        "small",
        n +
          " " +
          label +
          (n === 1 ? "" : "s") +
          (p.list
            ? " · " +
              (p.list.previous ? p.list.previous + " ← " : "") +
              (p.list.value ?? "data") +
              " → " +
              p.list.next
            : p.dynamic
              ? t(" · starts at 1", " · commence à 1")
              : ""),
      ),
      add,
      remove,
      clear,
    );
    block.append(tools);
  }
  if (!f.children) return false;
  if (p.members || p.item) heading.append(button(t("Paste", "Coller"), bulk));
  if (p.item) heading.append(button(t("Generate…", "Générer…"), options));
  const box = node("div", "", "nested-samples");
  block.append(box);
  // Each child writes to the same sample the runner will use. The worker
  // receives a plain data tree with these control settings stripped out.
  function child(sample: ArgumentSample, info: ParameterInfo, name: string) {
    return Object.assign(sample, {
      parameter: { ...info, name },
      settings: (sample as Partial<Field>).settings ?? defaultSettings(info),
    });
  }
  if (p.item) {
    if (!f.children.length)
      box.append(
        node("small", p.list ? "nil" : t("Empty sample", "Exemple vide")),
      );
    for (const [i, sample] of f.children.entries()) {
      const entry = node("details", "", "sample-entry");
      const coords =
        f.shape.length === 2
          ? [Math.floor(i / f.shape[1]!), i % f.shape[1]!]
          : [i];
      const index = coords
        .map((n, axis) => String(BigInt(p.bounds[axis]!.lower) + BigInt(n)))
        .join(",");
      const name = p.name + "[" + index + "]";
      entry.append(
        node(
          "summary",
          (p.list
            ? t("Node ", "Nœud ")
            : p.file
              ? t("Record ", "Enregistrement ")
              : t("Item ", "Élément ")) +
            index +
            " · " +
            p.item.type,
        ),
      );
      entry.ontoggle = () => {
        if (entry.open && entry.childElementCount === 1) {
          const body = node("div");
          entry.append(body);
          paintFields(body, [child(sample, p.item!, name)], reset, fail);
        }
      };
      entry.open = i === 0;
      box.append(entry);
    }
  } else {
    const children = f.children.map((sample, i) => {
      const field = p.target ?? p.members![i]!;
      return child(
        sample,
        field,
        p.name + (p.pointer ? "^" : "") + (p.target ? "" : "." + field.name),
      );
    });
    paintFields(box, children, reset, fail);
  }
  return true;
}

/** Fixtures for routines which take a path or call Ouvrir on a local handle. */
export function virtualFiles(reset: () => void) {
  const files: { path: string; text: string }[] = [];
  const section = node("details");
  const summary = node(
    "summary",
    t("Virtual text files", "Fichiers texte virtuels"),
  );
  const list = node("div");
  function draw() {
    summary.textContent =
      t("Virtual text files", "Fichiers texte virtuels") +
      (files.length ? " (" + files.length + ")" : "");
    list.replaceChildren();
    for (const [index, file] of files.entries()) {
      const row = node("div", "", "file-controls");
      const path = node("input");
      path.value = file.path;
      path.ariaLabel = t("File name ", "Nom du fichier ") + (index + 1);
      path.oninput = () => {
        file.path = path.value;
        reset();
      };
      const contents = node("textarea", "", "file-text");
      contents.value = file.text;
      contents.rows = 3;
      contents.ariaLabel =
        t("File contents ", "Contenu du fichier ") + (index + 1);
      contents.placeholder = t("Paste text here…", "Colle du texte ici…");
      contents.oninput = () => {
        file.text = contents.value;
        reset();
      };
      row.append(
        labeled(t("Name for Ouvrir", "Nom pour Ouvrir"), path),
        button(t("Remove", "Retirer"), () => {
          files.splice(index, 1);
          reset();
          draw();
        }),
      );
      list.append(row, contents);
    }
  }
  function translate() {
    section.replaceChildren(
      summary,
      node(
        "small",
        t(
          "Add text files for routines that open a file by name. These samples are saved on this device and reset on every run.",
          "Ajoute les fichiers ouverts par leur nom. Ces exemples sont enregistrés sur cet appareil et sont réinitialisés à chaque exécution.",
        ),
      ),
      list,
      button(t("+ Add file", "+ Ajouter un fichier"), () => {
        let n = 1;
        while (files.some((f) => f.path === "input" + n + ".txt")) n++;
        files.push({ path: "input" + n + ".txt", text: "" });
        reset();
        draw();
        list.querySelectorAll("input")[files.length - 1]?.select();
      }),
    );
    draw();
  }
  translate();
  return { section, files, translate };
}
