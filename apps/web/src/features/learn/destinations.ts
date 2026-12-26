import { catalog } from "../challenges/catalog.js";
import { problems } from "./course.js";
import { t, local } from "./journal.js";
import { experiments } from "../playground/experiments.js";
import {
  activityURL,
  experimentURL,
  lessonURL,
  topicFor,
  track,
  version,
  type Topic,
} from "./connections.js";

type Section = "learn" | "practice" | "challenges";
// All titles and paths come from the built-in course. Never interpolate query text or user programs.
function link(href: string, label: string, title: string) {
  const text = title
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  return `<a href="${href}"><span>${label}</span><strong>${text}</strong><span aria-hidden="true">→</span></a>`;
}
export function destinations(
  topic: Topic,
  section: Section,
  complete = false,
  lessonTitle?: string,
) {
  const list: string[] = [];
  if (section !== "learn")
    list.push(
      link(
        lessonURL(topic),
        t("Learn", "Apprendre") + " · " + version(topic),
        lessonTitle ?? t("Review the lesson", "Revoir la leçon"),
      ),
    );
  if (section !== "practice") {
    const p = problems.find((item) => item.id === topic.practice)!;
    list.push(
      link(
        activityURL(topic, "practice", p.id),
        t("Practice", "S’entraîner") + " · V2",
        local(p.title),
      ),
    );
  }
  if (section !== "challenges")
    for (const id of topic.challenges) {
      const challenge = catalog.find(
        (p) => p.id === id && p.track === track(topic),
      )!;
      list.push(
        link(
          activityURL(topic, "challenges", id),
          t("Challenge", "Défi"),
          local(challenge.title),
        ),
      );
    }
  const demo = experiments[topic.experiment];
  list.push(
    link(
      experimentURL(topic),
      t("Playground", "Bac à sable") + " · " + version(topic),
      local(demo.title),
    ),
  );
  const title =
    section === "learn"
      ? t("Keep practising", "Pour aller plus loin")
      : t("Related activities", "Activités liées");
  return `<details class="connections" ${complete ? "open" : ""}><summary>${title}</summary><nav aria-label="${title}">${list.join("")}</nav></details>`;
}
export function prerequisite(
  topic: Topic,
  name: (id: Topic["lesson"]) => string,
) {
  const previous = topic.prerequisite && topicFor(topic.prerequisite);
  return previous
    ? `<a class="prior-lesson" href="${lessonURL(previous).slice("./learn.html".length)}">${t("Review in 3ème SI", "Revoir en 3ème SI")} · ${name(previous.lesson)} →</a>`
    : "";
}
