import type { DeclarationRow } from "@algo/core";
export type Pair = readonly [string, string];
export type Topic = "conditions" | "loops" | "arrays";
export type QueueState =
  | { phase: "queue"; state: "idle" | "paused" }
  | { phase: "queue"; state: "matched"; code: string }
  | {
      phase: "queue";
      state: "waiting" | "confirm";
      ticket: string;
      track: Settings["track"];
      level: 1 | 2;
      minutes: number;
      now: number;
      joined: number;
      offer: string | null;
      deadline: number | null;
      accepted: boolean;
      busy: boolean;
    };
export type Settings = {
  casual?: boolean;
  track: "course" | "bac" | "fac";
  topics: Topic[];
  difficulty: 1 | 2;
  minutes: number;
};
export type Draft = { source: string; declarations: DeclarationRow[] };
export type Problem = {
  title: Pair;
  prompt: Pair;
  example: Pair;
  topic: Topic;
};
export type Verdict =
  "ok" | "syntax" | "runtime" | "limit" | "wrong" | "method" | "fault";
export type Seat = {
  seat: number;
  badge: number;
  host: boolean;
  blocked?: boolean;
  retired?: boolean;
  ready: boolean;
  again: boolean;
  state: "waiting" | "solving" | "submitted" | "finished" | "left";
  winner: boolean;
  time: number | null;
  reaction: "wave" | "cheer" | "gg" | null;
};
export type Snapshot = {
  code: string;
  settings: Settings;
  me: number;
  remaining?: number;
  round: number;
  now: number;
  starts: number | null;
  ends: number | null;
  expires: number;
  locked: boolean;
  phase: "lobby" | "countdown" | "running" | "judging" | "done" | "void";
  roster: Seat[];
  receipt: { ticket: string; at: number; verdict: Verdict | null } | null;
  problem?: Problem;
  review?: {
    solution: Draft;
    tip: Pair;
    divergence: number | null;
    input: string;
    expected: string;
  };
};
export const badges = [
  "Atlas",
  "Luna",
  "Pixel",
  "Jade",
  "Nova",
  "Orion",
  "Kiwi",
  "Indigo",
  "Moka",
  "Ruby",
  "Iris",
  "Echo",
];
