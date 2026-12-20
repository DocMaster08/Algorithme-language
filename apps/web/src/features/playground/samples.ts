import {
  choices,
  connections,
  generate,
  isNumber,
  limit,
  paste,
  patterns,
  syncLinks,
  type Field,
  type Pattern,
} from "@algo/testing";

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
  const title = (bulk ? "Paste values for " : "Generate values for ") + p.name;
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
    area.placeholder = matrix ? "1 2 3\n4 5 6" : "12, 5, 8";
    area.rows = 7;
    area.required = true;
    area.spellcheck = false;
    form.append(
      labeled(
        "Separate values with spaces or commas. " +
          (matrix ? "Use a new line for each row. " : "") +
          "Quote text containing spaces.",
        area,
      ),
    );
  } else {
    const layout = node("div", "", "sample-options");
    dims.forEach((dim, i) =>
      layout.append(
        labeled(
          (dims.length === 1 ? "Length" : i ? "Columns" : "Rows") +
            " (max " +
            dim.max +
            ")",
          dim,
        ),
      ),
    );
    if (dims.length) {
      for (const id of choices(p)) pattern.add(new Option(patterns[id], id));
      pattern.value = field.settings.pattern;
      form.append(labeled("Pattern", pattern));
    }
    if (isNumber(p)) {
      layout.append(labeled("Minimum", low), labeled("Maximum", high));
    }
    form.append(layout);
    if (dims.length === 1 && isNumber(p))
      form.append(labeled("Distinct values only ", unique));
  }
  const error = node("div", "", "lab-error");
  error.role = "alert";
  const actions = node("div", "", "sample-actions");
  const submit = node(
    "button",
    bulk ? "Apply values" : "Generate",
    "button button-run",
  );
  actions.append(
    button("Cancel", () => dialog.close()),
    submit,
  );
  form.append(error, actions);
  form.onsubmit = (event) => {
    event.preventDefault();
    try {
      if (bulk) Object.assign(field, paste(p, area.value));
      else {
        const shape = dims.map((d) => d.valueAsNumber);
        const settings = {
          pattern: (pattern.value || "random") as Pattern,
          unique: unique.checked,
          min: low.valueAsNumber,
          max: high.valueAsNumber,
        };
        Object.assign(field, {
          shape,
          settings,
          cells: generate(p, shape, settings),
        });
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
      node("small", "No arguments needed. Run the routine directly."),
    );
  for (const f of fields) {
    const p = f.parameter;
    const block = node("section", "", "sample-field");
    const heading = node("div", "", "sample-heading");
    const name = node("strong", (p.byReference ? "Var " : "") + p.name);
    heading.append(name, node("small", p.type));
    block.append(heading);
    container.append(block);
    if (!f.shape.length) {
      block.classList.add("scalar");
      const control = cell(f, 0, p.name);
      scalars.set(f, control);
      const line = node("div", "", "sample-line");
      line.append(control);
      const options = connections(fields, p);
      if (options.length) {
        const select = node("select");
        select.ariaLabel = "Source for " + p.name;
        select.add(new Option("Manual", ""));
        options.forEach((link, i) => {
          const prefix = {
            length: "Length of ",
            rows: "Rows of ",
            columns: "Columns of ",
            item: "Item from ",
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
        line.append(button("Range", () => sampleDialog(f, false, refresh)));
      block.append(line);
      continue;
    }
    const actions = node("div", "", "field-actions");
    actions.append(
      button("Paste", () => sampleDialog(f, true, refresh)),
      button("Generate…", () => sampleDialog(f, false, refresh)),
    );
    heading.append(actions);
    const scroll = node("div", "", "sample-scroll");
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
        node("small", "Empty sample. Paste or generate values to fill it."),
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
        Object.assign(f, paste(p, text));
        refresh();
      } catch (e) {
        fail((e as Error).message);
      }
    });
    block.append(scroll);
    if (f.shape.some((n, i) => n !== limit(p, i)))
      block.append(
        node(
          "small",
          f.shape.join(" × ") +
            " " +
            (matrix ? "matrix" : "values") +
            " · Only the shown cells are initialized.",
        ),
      );
  }
}
