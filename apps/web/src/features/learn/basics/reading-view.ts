import { isPage } from "./reader/curriculum.js";
import { readPage } from "./reader/blocks.js";
import { local, t } from "../journal.js";
import type { Chapter, Lesson } from "./course.js";
import { escapeText } from "./mission-view.js";
import { readings, type ReadingId } from "./readings.js";

export function readLink(chapter: Chapter) {
  return `<a class="read-link" href="#read/${chapter.number}">${t("Read chapter", "Lire le chapitre")}</a>`;
}

function content(id: ReadingId) {
  const note = readings[id];
  return `<p>${escapeText(local(note.explanation))}</p>
 <div class="worked"><strong>${t("Example", "Exemple")}</strong> ${escapeText(local(note.example))}</div>`;
}

export function inlineReading(root: HTMLElement, lesson: Lesson, step: string) {
  if (lesson.id === "project") return "";
  const open =
    root.querySelector<HTMLDetailsElement>(`details[data-reading="${step}"]`)
      ?.open ?? lesson.steps[0] === step;
  return `<details class="reading" data-reading="${step}" ${open ? "open" : ""}>
 <summary>${escapeText(local(readings[lesson.id].question))}</summary>
 ${content(lesson.id)}</details>`;
}

export function chapterReading(
  chapter: Chapter,
  link: (lesson: Lesson) => string,
) {
  return chapter.lessons
    .map((lesson, i) => {
      const title = escapeText(local(lesson.title));
      if (lesson.id === "project")
        return `<a class="primary" href="${link(lesson)}">${t("Project", "Projet")} · ${title} →</a>`;
      if (isPage(lesson.id)) return readPage(lesson.id, link(lesson));
      return `<section class="reading">
 <div class="caps">${chapter.part}.${i + 1} · ${title}</div>
 <h2>${escapeText(local(readings[lesson.id].question))}</h2>
 ${content(lesson.id)}
 <a class="read-link" href="${link(lesson)}">${t("Try the exercises", "Faire les exercices")} →</a>
 </section>`;
    })
    .join("");
}
