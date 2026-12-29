import { localScopes, type DeclarationRow, type Edition } from "@algo/core";
import "./declarations.css";

let edition: Edition = "university";
const key = "algo.edition";
try {
  if (localStorage.getItem(key) === "school") edition = "school";
} catch {}
export function currentEdition() {
  return edition;
}
export function selectEdition(next: Edition, persist = true) {
  edition = next;
  if (!persist) return;
  try {
    localStorage.setItem(key, next);
  } catch {}
}

export function declarationTables(
  container: HTMLElement,
  rows: DeclarationRow[],
  source: string,
  changed: () => void,
  fr = false,
  routinesOnly = false,
  playgroundRoutines = false,
  strict = false,
) {
  const tr = (en: string, french: string) => (fr ? french : en);
  let scopes = localScopes(source);
  const scopeFields = new Map<HTMLSelectElement, DeclarationRow>();
  function updateScopes() {
    for (const [field, row] of scopeFields) {
      field.hidden = !scopes.length && !row.scope;
      field.replaceChildren(
        ...(routinesOnly
          ? []
          : [
              new Option(
                playgroundRoutines
                  ? tr("Shared", "Partagé")
                  : tr("Main", "Principal"),
                "",
              ),
            ]),
      );
      for (const name of new Set([...scopes, row.scope])) {
        if (name) field.add(new Option(name, name));
      }
      field.value = row.scope;
    }
  }
  function draw() {
    scopeFields.clear();
    container.replaceChildren();
    container.classList.add("declaration-tables");
    for (const table of ["TDO", "TDNT"] as const) {
      const types = table === "TDNT";
      if (types && routinesOnly) continue;
      const section = document.createElement("section");
      const title = types
        ? tr("New types", "Nouveaux types")
        : tr("Objects", "Objets");
      const nameLabel = types
        ? tr("Type name", "Nom du type")
        : tr("Object", "Objet");
      const definitionLabel = types
        ? tr("Definition", "Définition")
        : tr("Type / nature", "Type / nature");
      section.innerHTML = `<header><h3><b>${table}</b> ${title}</h3><button type="button" class="add-row">+ ${types ? tr("Add type", "Ajouter un type") : tr("Add object", "Ajouter un objet")}</button></header>
        <table><thead><tr><th>${nameLabel}</th><th>${definitionLabel}</th><th></th></tr></thead><tbody></tbody></table>`;
      const body = section.querySelector("tbody")!;
      section.querySelector("button")!.onclick = () => {
        rows.push({
          name: "",
          definition: "",
          table,
          scope:
            !types && (routinesOnly || playgroundRoutines)
              ? (scopes[0] ?? "")
              : "",
        });
        changed();
        draw();
        container
          .querySelector<HTMLInputElement>(
            `[data-row="${rows.length - 1}"] input`,
          )
          ?.focus();
      };
      rows.forEach((row, index) => {
        if (row.table !== table) return;
        const trElement = body.insertRow();
        trElement.dataset.row = String(index);
        const cell = trElement.insertCell();
        const name = document.createElement("input");
        name.value = row.name;
        name.placeholder = strict ? "" : types ? "Tab" : "i, n";
        name.ariaLabel = table + " · " + nameLabel + " " + body.rows.length;
        name.oninput = () => {
          row.name = name.value;
          changed();
        };
        cell.append(name);
        if (!types) {
          const scope = document.createElement("select");
          scope.ariaLabel = tr("Scope", "Portée") + " " + body.rows.length;
          scopeFields.set(scope, row);
          scope.onchange = () => {
            row.scope = scope.value;
            changed();
          };
          cell.append(scope);
        }
        const definition = document.createElement("textarea");
        definition.value = row.definition;
        definition.placeholder = strict
          ? ""
          : types
            ? "Tableau de 7 entiers"
            : "entier";
        definition.ariaLabel =
          table + " · " + definitionLabel + " " + body.rows.length;
        if (strict)
          for (const field of [definition, name]) {
            field.autocomplete = "off";
            field.autocapitalize = "off";
            field.setAttribute("autocorrect", "off");
          }
        definition.spellcheck = name.spellcheck = false;
        const size = () =>
          (definition.rows = Math.min(8, definition.value.split("\n").length));
        size();
        definition.oninput = () => {
          size();
          row.definition = definition.value;
          changed();
        };
        trElement.insertCell().append(definition);
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "×";
        remove.ariaLabel =
          tr("Remove", "Supprimer") + " " + table + " " + body.rows.length;
        remove.onclick = () => {
          rows.splice(index, 1);
          changed();
          draw();
        };
        trElement.insertCell().append(remove);
      });
      if (!body.rows.length) {
        const message = body.insertRow().insertCell();
        message.colSpan = 3;
        message.textContent = strict
          ? "—"
          : types
            ? tr(
                "Define an array, a record or a file type here.",
                "Définissez un tableau, un enregistrement ou un fichier.",
              )
            : tr(
                "Add variables and constants here.",
                "Ajoutez ici les variables et constantes.",
              );
      }
      container.append(section);
    }
    updateScopes();
  }
  draw();
  return {
    mark(index?: number) {
      container
        .querySelector("[aria-invalid]")
        ?.removeAttribute("aria-invalid");
      if (index === undefined) return;
      const row = container.querySelector<HTMLElement>(`[data-row="${index}"]`);
      row?.setAttribute("aria-invalid", "true");
      row?.scrollIntoView({ block: "nearest" });
    },
    update(source: string) {
      const next = localScopes(source);
      if (next.join() !== scopes.join()) {
        scopes = next;
        updateScopes();
      }
    },
  };
}
