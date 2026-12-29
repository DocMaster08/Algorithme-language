import {
  inventory,
  seriesRoute,
} from "../learn/basics/bac/series/inventory.js";
import { loadWorkbook } from "../learn/basics/bac/series/progress.js";
import { problems } from "../learn/course.js";
import { journal, local, t } from "../learn/journal.js";
import { path, chapterFor, type Track } from "../learn/basics/outline.js";
import { loadProgress, resume } from "../learn/basics/progress.js";
import { stepRoute, lessonFor } from "../learn/basics/outline.js";
import { catalog } from "../challenges/catalog.js";
import { savedState } from "../challenges/progress.js";
import { type SavedExercise } from "../challenges/library.js";
import type { Activity } from "../challenges/storage.js";
import { type Summary, publicId } from "../challenges/community-api.js";

export const tracks = {
  course: "3ème SI",
  bac: "4ème SI · Bac",
  fac: "Faculté · V2",
};
export const levels = Object.keys(tracks) as Track[];
export function currentTrack(): Track {
  try {
    const year = localStorage.getItem("algo.learn.year");
    return year === "fac" ? "fac" : year === "4" ? "bac" : "course";
  } catch {
    return "course";
  }
}
export function study(track: Track) {
  const progress = loadProgress(track);
  const steps = path.filter((id) => chapterFor(id).track === track);
  const done = steps.filter((id) => progress.attempts[id]?.completed).length;
  const next = resume(progress, steps);
  return {
    track,
    done,
    total: steps.length,
    title:
      done === steps.length
        ? t("Review course", "Revoir le cours")
        : local(lessonFor(next).title),
    href:
      "./learn.html" + (done === steps.length ? "#" + track : stepRoute(next)),
  };
}

export function practice() {
  const done = problems.filter((p) => journal.entries[p.id]?.passed).length;
  const recent = problems.find(
    (p) => p.id === journal.last && !journal.entries[p.id]?.passed,
  );
  const next = recent ?? problems.find((p) => !journal.entries[p.id]?.passed);
  return {
    done,
    total: problems.length,
    href: "./practice.html" + (next ? "#" + next.id : ""),
    title: next ? local(next.title) : t("Skill map", "Carte des compétences"),
  };
}
export function workbookProgress() {
  const { attempts } = loadWorkbook();
  return {
    done: inventory.filter((e) => attempts[e.no]?.completed).length,
    total: inventory.length,
    href: "./learn.html" + seriesRoute(),
  };
}
export const published = (items: Summary[]) =>
  items.map((item) => ({ ...item, id: publicId(item.id) }));
export function challengeProgress(items: Summary[]) {
  const all = [...catalog, ...published(items)];
  const entries = all.map((item) => ({ ...item, state: savedState(item.id) }));
  const active = entries.find((e) => e.state === "started");
  return {
    done: entries.filter((p) => p.state === "solved").length,
    breakdown: levels.map((level) => {
      const rows = entries.filter((e) => e.track === level);
      return {
        level,
        total: rows.length,
        done: rows.filter((e) => e.state === "solved").length,
      };
    }),
    total: all.length,
    href:
      "./challenges.html" +
      (active ? "#" + active.track + "/" + active.id : ""),
    title: active
      ? local(active.title)
      : t("Explore challenges", "Explorer les défis"),
  };
}

export type EventRow = {
  title: string;
  href: string | undefined;
  time: number;
  group: "practice" | "catalog" | "private";
  kind: "run" | "check" | "review";
  success: boolean;
};
export function timeline(
  attempts: Activity[],
  items: SavedExercise[],
  community: Summary[],
) {
  const targets = new Map(
    [
      ...catalog,
      ...published(community),
      ...items.map((i) => ({ ...i.definition, id: i.id })),
    ].map((p) => [p.id, p]),
  );
  const log: EventRow[] = [];
  for (const a of attempts) {
    const item = targets.get(a.exercise);
    log.push({
      title: item
        ? local(item.title)
        : t("Unavailable exercise", "Exercice indisponible"),
      href: item
        ? "./challenges.html#" + item.track + "/" + item.id
        : undefined,
      time: a.time,
      kind: a.kind,
      success: a.success,
      group: a.exercise.startsWith("local.") ? "private" : "catalog",
    });
  }
  for (const a of journal.attempts) {
    const p = problems.find((p) => p.id === a.id);
    if (p)
      log.push({
        title: local(p.title),
        href: "./practice.html#" + (a.review ? "review/" : "") + p.id,
        time: a.time,
        success: a.success,
        kind: a.review ? "review" : "check",
        group: "practice",
      });
  }
  return log.sort((a, b) => b.time - a.time);
}
