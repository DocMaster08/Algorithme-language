import { t } from "../../learn/journal.js";
import { action, el } from "../publication.js";
import { message, reason, rules } from "./copy.js";
import type { Client } from "./client.js";
import type { QueueState, Settings } from "../../../../race/contract.js";
type Track = Settings["track"];
const tracks: Record<Track, string> = {
  course: "3ème SI · V1",
  bac: "4ème SI · V1",
  fac: "Faculté · V2",
};

export function publicQueue(
  root: HTMLElement,
  error: HTMLElement,
  client: Client,
  track: Track,
  signal: AbortSignal,
) {
  const title = el("h2", t("Find a partner", "Trouver un adversaire"));
  const status = el("p", "", "queue-status");
  status.role = "status";
  const clock = el("strong", "", "race-clock");
  clock.role = "timer";
  const bar = el("div", "", "race-top");
  const summary = el("span");
  const text = el("div");
  text.append(title, summary);
  bar.append(text, clock);
  const body = el("div", "", "queue-body");
  const left = el("div"),
    right = el("aside");
  const choices = el("div", "", "queue-options");
  const experience = [
    t("Learning the basics · Easy", "Je débute · Facile"),
    t("Regular practice · Medium", "Je pratique souvent · Moyen"),
  ];
  function pick(label: string, options: string[], name: string) {
    const field = el("label", label),
      box = el("select");
    box.name = name;
    options.forEach((v, i) => box.add(new Option(v, String(i))));
    field.append(box);
    choices.append(field);
    return box;
  }
  const levels = Object.keys(tracks) as Track[];
  const school = pick(t("Track", "Cursus"), Object.values(tracks), "track");
  school.selectedIndex = levels.indexOf(track);
  const level = pick(t("Experience", "Expérience"), experience, "level");
  const duration = pick(
    t("Time per round", "Durée de la manche"),
    ["10 min", "20 min"],
    "duration",
  );
  const buttons = el("div", "", "race-row");
  const other = el("div", "", "race-row");
  const note = el("p", "", "race-note");
  const find = action(
    t("Find a match", "Chercher une partie"),
    () =>
      submit({
        op: "find",
        track: levels[school.selectedIndex],
        level: level.selectedIndex + 1,
        minutes: duration.selectedIndex ? 20 : 10,
      }),
    "primary queue-find",
  );
  const cancel = action(
    t("Leave queue", "Quitter la file"),
    () => exit(),
    "plain queue-cancel",
  );
  const confirm = action(
    t("I'm ready", "Je suis prêt"),
    () => {
      if (current?.state === "confirm")
        submit({ op: "accept", offer: current.offer });
    },
    "primary queue-confirm",
  );
  const retry = action(
    t("Check again", "Actualiser"),
    () => submit({ op: "pulse" }),
    "plain queue-retry",
  );
  buttons.append(find, confirm, cancel, retry);
  other.append(
    action(
      t("Private room", "Salon privé"),
      () => exit("/race"),
      "plain queue-private",
    ),
    action(
      t("Solo practice", "Entraînement solo"),
      () => exit(""),
      "plain queue-solo",
    ),
  );
  left.append(status, choices, buttons, note, other);
  right.append(
    el("h3", t("One problem, two players", "Un problème, deux joueurs")),
    el(
      "p",
      t(
        "Conditions, loops or arrays. We match the exact track, experience and timer you choose. Both players confirm before a six-second countdown.",
        "Conditions, boucles ou tableaux. Même cursus, même expérience et même durée. Les deux joueurs confirment avant un compte à rebours de six secondes.",
      ),
    ),
    el("p", rules(true)),
    el(
      "p",
      t(
        "12 submissions each, 3 seconds apart. Run locally as often as you like. Aliases are assigned at random. No rankings or chat. Report or block a player from the roster.",
        "12 envois chacun, espacés de 3 secondes. Exécutions locales illimitées. Les pseudos sont attribués au hasard. Aucun classement ni chat. Signale ou bloque un joueur dans la liste des participants.",
      ),
    ),
  );
  body.append(left, right);
  root.replaceChildren(bar, body);
  let current: QueueState | undefined,
    offset = 0,
    working = false,
    done = false;
  let pending: (() => void) | undefined;
  let last = "";
  function exit(destination?: string) {
    if (working) {
      pending = () => exit(destination);
      return;
    }
    const hash =
      destination === undefined
        ? undefined
        : "#" + levels[school.selectedIndex] + destination;
    if (current && "ticket" in current)
      submit({ op: "cancel", ticket: current.ticket }, hash);
    else if (hash) location.hash = hash;
  }
  function tick() {
    if (!current || !("ticket" in current)) return;
    const now = performance.now() + offset;
    const seconds = Math.max(
      0,
      current.deadline === null
        ? Math.floor((now - current.joined) / 1000)
        : Math.ceil((current.deadline - now) / 1000),
    );
    const value =
      Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    if (clock.textContent !== value) clock.textContent = value;
  }
  function display(s: QueueState) {
    const was = current;
    current = s;
    if (s.state === "matched") {
      done = true;
      location.replace("#" + levels[school.selectedIndex] + "/race/" + s.code);
      return;
    }
    const searching = "ticket" in s;
    if (searching) {
      offset = s.now - performance.now();
      tick();
      school.selectedIndex = levels.indexOf(s.track);
      level.selectedIndex = s.level - 1;
      duration.selectedIndex = s.minutes === 20 ? 1 : 0;
    }
    const key = searching
      ? [s.state, s.offer, s.accepted, s.busy, s.ticket].join("/")
      : s.state;
    if (key === last) return;
    last = key;
    choices.hidden = searching || s.state === "paused";
    find.hidden = s.state !== "idle";
    cancel.hidden = !searching;
    confirm.hidden = s.state !== "confirm" || s.accepted;
    retry.hidden = s.state !== "paused";
    clock.hidden = !searching;
    summary.textContent = searching
      ? [tracks[s.track], experience[s.level - 1], s.minutes + " min"].join(
          " · ",
        )
      : t("Casual · No rating", "Amical · Sans classement");
    title.textContent =
      s.state === "confirm"
        ? t("Match found", "Adversaire trouvé")
        : s.state === "waiting"
          ? t("Time in queue", "Temps dans la file")
          : t("Find a partner", "Trouver un adversaire");
    status.textContent =
      s.state === "paused"
        ? message("paused")
        : s.state === "confirm"
          ? s.accepted
            ? t(
                "Ready. Waiting for the other player.",
                "Prêt. En attente de l’autre joueur.",
              )
            : t(
                "Confirm before the timer expires to start together.",
                "Confirme avant la fin du minuteur pour démarrer ensemble.",
              )
          : s.state === "waiting"
            ? s.busy
              ? t(
                  "All match slots are reserved. You can stay in line.",
                  "Tous les créneaux sont réservés. Tu peux rester dans la file.",
                )
              : was?.state === "confirm"
                ? t(
                    "Your partner left or missed the offer. You kept your place.",
                    "L’autre joueur a quitté la file ou a manqué la confirmation. Tu gardes ta place.",
                  )
                : t(
                    "Looking for a player with the same settings…",
                    "Recherche d’un joueur avec les mêmes réglages…",
                  )
            : was && "ticket" in was
              ? t(
                  "You’re out of the queue. Start a new search when ready.",
                  "Tu as quitté la file. Relance une recherche quand tu veux.",
                )
              : t(
                  "Choose your settings for this match.",
                  "Choisis les réglages de cette partie.",
                );
    note.textContent = searching
      ? t(
          "Search stops after 3 minutes or 18 seconds without a connection. Choosing another activity cancels the search.",
          "La recherche s’arrête après 3 minutes ou 18 secondes sans connexion. Choisir une autre activité annule la recherche.",
        )
      : t("Prefer a different pace?", "Envie d’un autre rythme ?");
    if (!confirm.hidden) confirm.focus({ preventScroll: true });
    else if (was && document.activeElement === document.body)
      (searching ? cancel : find.hidden ? retry : find).focus({
        preventScroll: true,
      });
  }
  function submit(cmd: { op: string; [key: string]: unknown }, go?: string) {
    if (done || signal.aborted) return;
    if (working) {
      if (cmd.op !== "pulse") pending = () => submit(cmd, go);
      return;
    }
    working = true;
    buttons.setAttribute("aria-busy", "true");
    void client
      .queue(cmd)
      .then((s) => {
        if (signal.aborted) return;
        error.textContent = "";
        if (go && s.state === "idle") {
          done = true;
          location.hash = go;
          return;
        }
        display(s);
      })
      .catch((e) => {
        if (signal.aborted) return;
        const key = reason(e);
        if (["paused", "suspended", "signin", "disabled"].includes(key))
          display({ phase: "queue", state: "paused" });
        error.textContent = message(key);
        retry.hidden = false;
        last = "";
      })
      .finally(() => {
        working = false;
        buttons.removeAttribute("aria-busy");
        const next = pending;
        pending = undefined;
        next?.();
      });
  }
  for (const item of [find, confirm, cancel, retry, clock, choices])
    item.hidden = true;
  status.textContent = t("Checking queue…", "Vérification de la file…");
  if (!client.matchmaking) {
    display({ phase: "queue", state: "paused" });
    retry.hidden = true;
    return;
  }
  submit({ op: "pulse" });
  const poll = () => {
    if (current && "ticket" in current && !working) submit({ op: "pulse" });
  };
  const watch = setInterval(poll, 3000),
    timer = setInterval(tick, 250);
  window.addEventListener("online", poll, { signal });
  document.addEventListener("visibilitychange", poll, { signal });
  signal.addEventListener(
    "abort",
    () => {
      clearInterval(watch);
      clearInterval(timer);
    },
    { once: true },
  );
}
