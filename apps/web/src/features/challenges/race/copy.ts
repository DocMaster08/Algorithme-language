import { t, local } from "../../learn/journal.js";
import type { Pair, Settings, Seat } from "../../../../race/contract.js";
import { badges } from "../../../../race/contract.js";
export const topics = {
  conditions: ["Conditions", "Conditions"],
  loops: ["Loops", "Boucles"],
  arrays: ["Arrays", "Tableaux"],
} as const;
export const alias = (p: Seat) =>
  p.retired
    ? t("Former player", "Ancien joueur")
    : badges[p.badge] + " · " + p.seat;
export const rules = (casual = false) =>
  (casual ? "" : t("2–6 players. ", "2 à 6 joueurs. ")) +
  t(
    "The first correct submission wins. Correct submissions received by the server within 250 ms of first place share the win. Everyone can finish before the reference is shown.",
    "La première réponse correcte gagne. Les réponses correctes reçues par le serveur dans les 250 ms qui suivent partagent la victoire. Chacun peut terminer avant de découvrir le corrigé.",
  );
export const settings = (s: Settings) =>
  [
    s.track === "fac"
      ? "Faculté · V2"
      : s.track === "bac"
        ? "4ème SI · V1"
        : "3ème SI · V1",
    s.topics.map((x) => local(topics[x])).join(" + "),
    s.difficulty === 1 ? t("Easy", "Facile") : t("Medium", "Moyen"),
    s.minutes + " min",
  ].join(" · ");
const messages: Record<string, Pair> = {
  paused: [
    "Public matchmaking is paused.",
    "Les courses publiques sont en pause.",
  ],
  suspended: [
    "Public matchmaking is temporarily unavailable for your account.",
    "Les courses publiques sont temporairement indisponibles pour ton compte.",
  ],
  capacity: [
    "The queue is full. Try later or practise solo.",
    "La file est pleine. Réessaie plus tard ou entraîne-toi en solo.",
  ],
  attempts: [
    "All 12 submissions used. Local runs are still available.",
    "Les 12 envois ont été utilisés. Tu peux encore exécuter ton code localement.",
  ],
  disabled: [
    "Races are closed on this server.",
    "Les courses sont fermées sur ce serveur.",
  ],
  signin: [
    "Sign in with an invited pilot account.",
    "Connecte-toi avec un compte invité au pilote.",
  ],
  missing: [
    "Room unavailable. Check the invite or ask for a new one.",
    "Salon indisponible. Vérifie l’invitation ou demande une nouvelle invitation.",
  ],
  invalid: [
    "Check the code, settings or answer size.",
    "Vérifie le code, les réglages ou la taille de la réponse.",
  ],
  closed: [
    "The room is locked or this action is no longer available.",
    "Le salon est verrouillé ou cette action n’est plus disponible.",
  ],
  full: ["This room is full.", "Le salon est complet."],
  slow: [
    "Too fast. Wait a few seconds before trying again.",
    "Attends quelques secondes avant de réessayer.",
  ],
  busy: [
    "A submission is already pending or correct.",
    "Une réponse est en attente ou déjà correcte.",
  ],
  host: ["Only the host can do that.", "Action réservée à l’hôte."],
  ready: [
    "Wait until at least two players are ready and everyone has confirmed.",
    "Attends au moins deux joueurs et la confirmation de chacun.",
  ],
  stale: ["The round changed. Refreshing…", "Nouvelle manche. Actualisation…"],
  ok: [
    "Correct. Waiting for the other players.",
    "Correct. En attente des autres joueurs.",
  ],
  wrong: [
    "Incorrect output. Check the boundary cases.",
    "Sortie incorrecte. Vérifie les cas limites.",
  ],
  method: ["Check the required method.", "Vérifie la méthode demandée."],
  syntax: [
    "Compilation failed. Check your code and declarations.",
    "Échec de compilation. Vérifie ton code et tes déclarations.",
  ],
  runtime: [
    "Runtime error. Check the input order and indices.",
    "Erreur d’exécution. Vérifie l’ordre des entrées et les indices.",
  ],
  limit: [
    "Execution or output limit reached.",
    "Limite de temps ou de sortie atteinte.",
  ],
  fault: [
    "Judging failed. This round has no competitive result.",
    "Échec de la correction. Cette manche est annulée.",
  ],
};
export const message = (code: string) =>
  local(
    messages[code] ?? [
      "Connection interrupted. Try again.",
      "Connexion interrompue. Réessaie.",
    ],
  );
export const reason = (error: unknown) =>
  error instanceof Error && Object.hasOwn(messages, error.message)
    ? error.message
    : "offline";
