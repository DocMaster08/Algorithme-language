import { plot } from "../bac/charts.js";
import { picture } from "./pictures.js";
import { local, t } from "../../journal.js";
import { pages, isReview, type PageId } from "./curriculum.js";
import { chapterFor } from "../course.js";
import type { Block, Concept } from "./model.js";
export const esc = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function listing(source: string, active?: number) {
  const lines = source.split("\n").map((line) =>
    esc(line).replace(
      /&quot;.*?&quot;|\b(?:Algorithme|D[ée]but|Fin|DIV|MOD|Pour|Pas|Faire|Tant|Que|Répéter|Fonction|Procédure|Var|Const|Types|Type|Tableau|Structure|FinStructure|Enregistrement|Nil|FinSi|FinSelon|Selon|FinTQ|FinPour|TantQue|Retourner|Si|Sinon|Alors|ET|OU|NON)\b|[\p{L}_]+(?=\()|\b\d+(?:\.\d+)?\b|←/gu,
      (token) => {
        const kind = token.startsWith("&")
          ? "text"
          : /^\d/.test(token)
            ? "number"
            : "keyword";
        return '<b class="ink-' + kind + '">' + token + "</b>";
      },
    ),
  );
  return (
    '<pre class="book-code"><code>' +
    lines
      .map((line, i) => (i + 1 === active ? "<mark>" + line + "</mark>" : line))
      .join("\n") +
    "</code></pre>"
  );
}
export function block(b: Block, interactive = false): string {
  switch (b.kind) {
    case "walk": {
      const caption = "<figcaption>" + esc(local(b.caption)) + "</figcaption>";
      if (!interactive)
        return (
          '<figure class="walk-table">' +
          caption +
          block({
            kind: "table",
            headers: [["Action", "Action"], ...b.labels, ["Reason", "Raison"]],
            rows: b.steps.map(([action, values, reason]) => [
              action,
              ...values.map((v) => [v, v] as [string, string]),
              reason,
            ]),
          }) +
          "</figure>"
        );
      return (
        '<figure class="state-walk">' +
        caption +
        '<div aria-live="polite" aria-atomic="true">' +
        b.steps
          .map(
            ([action, values, reason], i) =>
              "<div data-step " +
              (i ? "hidden" : "") +
              "><strong>" +
              esc(local(action)) +
              "</strong><dl>" +
              values
                .map(
                  (value, j) =>
                    "<div" +
                    (i && b.steps[i - 1]![1][j] !== value
                      ? ' class="changed"'
                      : "") +
                    "><dt>" +
                    esc(local(b.labels[j]!)) +
                    "</dt><dd>" +
                    esc(value) +
                    "</dd></div>",
                )
                .join("") +
              "</dl><p>" +
              esc(local(reason)) +
              "</p></div>",
          )
          .join("") +
        '</div><div class="book-actions"><button type="button" data-prev disabled>← ' +
        t("Back", "Précédent") +
        "</button><span>1 / " +
        b.steps.length +
        '</span><button type="button" data-next>' +
        t("Next", "Suivant") +
        " →</button></div></figure>"
      );
    }
    case "replay":
      return (
        '<figure class="book-replay"><figcaption>' +
        esc(local(b.caption)) +
        "</figcaption><div>" +
        listing(b.source) +
        "</div></figure>"
      );
    case "declaration": {
      const fields = [
        t("Type name", "Nom du type"),
        t("Definition", "Définition"),
      ];
      return interactive
        ? '<form class="book-predict book-declare"><strong>TDNT · ' +
            esc(local(b.task)) +
            "</strong>" +
            fields
              .map(
                (f) =>
                  "<label>" +
                  f +
                  '<input maxlength="90" autocomplete="off"></label>',
              )
              .join("") +
            "<button>" +
            t("Check", "Vérifier") +
            '</button><p role="status"></p></form>'
        : "<details><summary>TDNT · " +
            esc(local(b.task)) +
            "</summary>" +
            listing(b.name + " = " + b.definition) +
            "</details>";
    }
    case "subheading":
      return '<h3 class="book-subhead">' + esc(local(b.text)) + "</h3>";
    case "plot":
      return plot(b.chart);
    case "picture":
      return picture(b.name);
    case "link":
      return (
        '<p><a class="read-link" href="' +
        esc(b.href) +
        '">' +
        esc(local(b.label)) +
        " →</a></p>"
      );
    case "predict":
      return interactive
        ? '<form class="book-predict"><label>' +
            esc(local(b.task)) +
            '<input maxlength="80" autocomplete="off"></label><button>' +
            t("Try", "Essayer") +
            '</button><p role="status"></p></form>'
        : "<details><summary>" +
            esc(local(b.task)) +
            "</summary><p>" +
            esc(b.answer) +
            " · " +
            esc(local(b.why)) +
            "</p></details>";
    case "note":
      return "<p>" + esc(local(b.text)) + "</p>";
    case "code":
      return listing(b.source);
    case "table": {
      const headers = b.headers.map((h) => esc(local(h)));
      const stacked =
        headers.length >= 3 &&
        (headers.some((h) => h.length > 10) ||
          b.rows.some((row) => row.some((cell) => local(cell).length > 10)));
      return (
        '<div class="book-scroll"><table' +
        (stacked ? ' class="book-terms"' : "") +
        "><thead><tr>" +
        headers.map((h) => '<th scope="col">' + h + "</th>").join("") +
        "</tr></thead><tbody>" +
        b.rows
          .map(
            (row) =>
              "<tr>" +
              row
                .map((cell, i) => {
                  const label = stacked
                    ? ' data-title="' + headers[i] + '"'
                    : "";
                  return (
                    (i === 0 ? '<th scope="row"' : "<td") +
                    label +
                    ">" +
                    esc(local(cell)) +
                    (i === 0 ? "</th>" : "</td>")
                  );
                })
                .join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table></div>"
      );
    }
    case "flow":
      return (
        '<ol class="book-flow">' +
        b.cells.map((c) => "<li>" + esc(local(c)) + "</li>").join("") +
        "</ol>"
      );
    case "strip":
      return (
        '<div class="book-strip">' +
        [...b.word]
          .map(
            (letter, i) =>
              '<div class="' +
              (i >= b.start && i < b.end ? "kept" : "") +
              '"><small>' +
              (i + (b.origin ?? 0)) +
              "</small><b>" +
              esc(letter) +
              "</b></div>",
          )
          .join("") +
        "</div>"
      );
  }
}
export function explanation(c: Concept, interactive = false) {
  return (
    "<h2>" +
    esc(local(c.heading)) +
    "</h2><p>" +
    esc(local(c.explanation)) +
    "</p>" +
    c.blocks.map((b) => block(b, interactive)).join("")
  );
}
export function readPage(id: PageId, href: string) {
  const page = pages[id];
  return (
    '<section class="book-text book-print"><h2>' +
    chapterFor(id).part +
    "." +
    (chapterFor(id).steps.indexOf(id) + 1) +
    " · " +
    local(page.title) +
    "</h2>" +
    (isReview(id)
      ? "<p>" + esc(local(page.goal)) + "</p>"
      : page.concepts.map((c) => explanation(c)).join("")) +
    '<a class="read-link" href="' +
    href +
    '">' +
    t("Try the exercises", "Faire les exercices") +
    " →</a></section>"
  );
}
