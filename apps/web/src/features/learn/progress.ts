import { progressStore } from "../challenges/storage.js";
import { initialLine, type SecondValue } from "./search.js";
import type { Language } from "../../editor/text.js";

export interface Progress {
  language: Language;
  stage: "predict" | "repeat" | "edit";
  choice: "first" | "second" | "both" | null;
  line: string;
  second: SecondValue;
  replayed: boolean;
}

const key = "algo.learn.two-cell-search.v1";
export function fresh(language: Language): Progress {
  return {
    language,
    stage: "predict",
    choice: null,
    line: initialLine,
    second: 9,
    replayed: false,
  };
}

export function restore(review?: string): Progress {
  const state = fresh("en");
  try {
    const raw = review ?? progressStore.getItem(key);
    if (!raw) {
      const old = JSON.parse(
        progressStore.getItem("algo.learn.first-programs.v1") ?? "null",
      );
      return fresh(old?.language === "fr" ? "fr" : "en");
    }
    const data = JSON.parse(raw);
    if (data?.language === "fr") state.language = "fr";
    if (["first", "second", "both"].includes(data?.choice))
      state.choice = data.choice;
    if (state.choice && ["edit", "repeat"].includes(data.stage))
      state.stage = data.stage;
    if (state.stage === "edit") {
      if (typeof data.line === "string") state.line = data.line.slice(0, 300);
      if (data.second === 12) state.second = 12;
      state.replayed = data.replayed === true;
    }
  } catch {
    /* Storage is optional. */
  }
  return state;
}
export function save(state: Progress) {
  try {
    progressStore.setItem(key, JSON.stringify(state));
  } catch {
    /* Keep playing in memory. */
  }
}
