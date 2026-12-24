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
export function listing(source: string) {
  const lines = source.split("\n").map((line) =>
    esc(line).replace(
      /&quot;.*?&quot;|\b(?:Algorithme|D[ée]but|Fin|DIV|MOD|Pour|Pas|Faire|Tant|Que|Répéter|Fonction|Procédure|Retourner|Si|Sinon|Alors|ET|OU|NON)\b|[\p{L}_]+(?=\()|\b\d+(?:\.\d+)?\b|←/gu,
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
  return '<pre class="book-code"><code>' + lines.join("\n") + "</code></pre>";
}
export function block(b: Block): string {
  switch (b.kind) {
    case "note":
      return "<p>" + esc(local(b.text)) + "</p>";
    case "code":
      return listing(b.source);
    case "table":
      return (
        '<div class="book-scroll"><table><thead><tr>' +
        b.headers
          .map((h) => '<th scope="col">' + esc(local(h)) + "</th>")
          .join("") +
        "</tr></thead><tbody>" +
        b.rows
          .map(
            (row) =>
              "<tr>" +
              row
                .map((cell, i) =>
                  i === 0
                    ? '<th scope="row">' + esc(local(cell)) + "</th>"
                    : "<td>" + esc(local(cell)) + "</td>",
                )
                .join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table></div>"
      );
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
              i +
              "</small><b>" +
              esc(letter) +
              "</b></div>",
          )
          .join("") +
        "</div>"
      );
  }
}
export function explanation(c: Concept) {
  return (
    "<h2>" +
    esc(local(c.heading)) +
    "</h2><p>" +
    esc(local(c.explanation)) +
    "</p>" +
    c.blocks.map(block).join("")
  );
}
export function readPage(id: PageId, href: string) {
  const page = pages[id];
  return (
    '<section class="book-text book-print"><h2>' +
    chapterFor(id).number +
    "." +
    (chapterFor(id).steps.indexOf(id) + 1) +
    " · " +
    local(page.title) +
    "</h2>" +
    (isReview(id)
      ? "<p>" + esc(local(page.goal)) + "</p>"
      : page.concepts.map(explanation).join("")) +
    '<a class="read-link" href="' +
    href +
    '">' +
    t("Try the exercises", "Faire les exercices") +
    " →</a></section>"
  );
}
