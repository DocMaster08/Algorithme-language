import { readPage } from "./reader/blocks.js";
import { local, t } from "../journal.js";
import type { Chapter, Lesson } from "./course.js";
import { escapeText } from "./mission-view.js";
export function readLink(chapter: Chapter) {
  return `<a class="read-link" href="#read/${chapter.number}">${t("Read chapter", "Lire le chapitre")}</a>`;
}

export function chapterReading(
  chapter: Chapter,
  link: (lesson: Lesson) => string,
) {
  return chapter.lessons
    .map((lesson) => {
      const title = escapeText(local(lesson.title));
      if (lesson.id === "project")
        return `<a class="primary" href="${link(lesson)}">${t("Project", "Projet")} · ${title} →</a>`;
      return readPage(lesson.id, link(lesson));
    })
    .join("");
}
