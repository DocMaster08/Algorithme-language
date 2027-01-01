import { t, local } from "../../learn/journal.js";
import { action, el } from "../publication.js";
import { connect, type Client } from "./client.js";
import { alias, message, reason, rules, settings, topics } from "./copy.js";
import {
  badges,
  type Snapshot,
  type Settings,
  type Seat,
  type Topic,
} from "../../../../race/contract.js";
import { play } from "./play.js";
import { publicQueue } from "./queue.js";
import "./race.css";

const names = {
  course: "3ème SI · V1",
  bac: "4ème SI · Bac · V1",
  fac: "Faculté · V2",
};
const mark = (text: string) => el("p", text, "race-note");
const row = () => el("div", "", "race-row");
const reactions = { wave: "👋", cheer: "👏", gg: "⭐" };
const time = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};
function link(label: string, href: string) {
  const a = el("a", label);
  a.href = href;
  return a;
}
function select(label: string, options: string[]) {
  const parent = el("label", label),
    box = el("select");
  box.ariaLabel = label;
  options.forEach((item, i) => box.add(new Option(item, String(i))));
  parent.append(box);
  return { box, parent };
}
type Track = Settings["track"];
export async function openRace(
  root: HTMLElement,
  track: Track,
  invite: string | undefined,
  signal: AbortSignal,
) {
  const publicTitle = t("Public race", "Course publique");
  const heading = el(
    "h1",
    invite === "public" ? publicTitle : t("Private race", "Course privée"),
  );
  document.title = heading.textContent + " · Algorithme";
  const error = el("div", "", "race-error");
  error.role = "alert";
  const main = el("div");
  root.replaceChildren(heading, error, main);
  main.append(
    mark(t("Checking availability…", "Vérification de la disponibilité…")),
  );
  let client: Client;
  try {
    client = await connect(signal);
  } catch (e) {
    if (signal.aborted) return;
    main.replaceChildren(
      mark(message(reason(e))),
      link(t("Practice solo", "S’entraîner en solo"), "#" + track),
    );
    return;
  }
  if (signal.aborted) return;
  const code = invite?.toUpperCase();
  if (client.synthetic)
    heading.append(el("small", t("Local demo", "Démo locale")));
  if (invite === "public") {
    publicQueue(main, error, client, track, signal);
    return;
  }
  if (code && /^[A-F0-9]{12}$/.test(code)) {
    try {
      const state = await client.send({ op: "watch", code });
      if (!signal.aborted) room(state);
      return;
    } catch (e) {
      if (signal.aborted) return;
      if (reason(e) !== "missing") error.textContent = message(reason(e));
    }
  }
  setup();
  function setup() {
    const box = el("div", "", "race-setup"),
      create = el("section"),
      join = el("section");
    const badge = select(t("Display alias", "Pseudo"), badges);
    badge.box.value = String(Math.floor(Math.random() * badges.length));
    const levels = Object.keys(names) as Track[];
    const level = select(t("Track", "Cursus"), Object.values(names));
    level.box.value = String(levels.indexOf(track));
    const difficulty = select(t("Difficulty", "Difficulté"), [
      t("Easy", "Facile"),
      t("Medium", "Moyen"),
    ]);
    const durations = [5, 10, 15, 20, 30];
    const minutes = select(
      t("Time limit", "Durée"),
      durations.map((x) => x + " min"),
    );
    minutes.box.value = "1";
    const pool = el("fieldset");
    pool.append(el("legend", t("Topic pool", "Notions")));
    const choices = (Object.keys(topics) as Topic[]).map((id) => {
      const opt = el("label"),
        check = el("input");
      check.type = "checkbox";
      check.value = id;
      check.checked = true;
      opt.append(check, local(topics[id]));
      pool.append(opt);
      return { id, check };
    });
    const input = el("input");
    input.type = "text";
    input.placeholder = "A1B2C3D4E5F6";
    input.autocomplete = "off";
    input.maxLength = 12;
    input.ariaLabel = t("Room code", "Code du salon");
    input.value = code?.slice(0, 12) ?? "";
    const open = action(
      t("Create room", "Créer un salon"),
      () =>
        void enter({
          op: "create",
          settings: {
            track: levels[level.box.selectedIndex],
            minutes: durations[minutes.box.selectedIndex],
            difficulty: difficulty.box.selectedIndex + 1,
            topics: choices.filter((x) => x.check.checked).map((x) => x.id),
          },
        }),
      "primary race-create",
    );
    const go = action(
      t("Join room", "Rejoindre"),
      () => void enter({ op: "join", code: input.value.trim().toUpperCase() }),
      "primary race-join",
    );
    input.onkeydown = (e) => {
      if (e.key === "Enter") go.click();
    };
    async function enter(cmd: object) {
      if (go.disabled) return;
      error.textContent = "";
      open.disabled = go.disabled = true;
      try {
        const state = await client.send({
          ...cmd,
          badge: badge.box.selectedIndex,
        });
        if (!signal.aborted) room(state);
      } catch (e) {
        error.textContent = message(reason(e));
        go.disabled = open.disabled = false;
      }
    }
    const options = row();
    options.append(level.parent, difficulty.parent, minutes.parent);
    create.append(
      el("h2", t("Host a race", "Organiser une course")),
      options,
      pool,
      open,
    );
    join.append(
      el("h2", t("Have a code?", "Déjà un code ?")),
      input,
      go,
      mark(
        t(
          "Join before the countdown. No free-text chat or public code sharing.",
          "Rejoins le salon avant le compte à rebours. Pas de discussion libre ni de publication de code.",
        ),
      ),
    );
    box.append(create, join);
    main.replaceChildren(mark(rules()), badge.parent, box);
    if (code) go.focus();
    else badge.box.focus({ preventScroll: true });
  }
  function room(initial: Snapshot) {
    const id = initial.code;
    const casual = !!initial.settings.casual;
    if (casual) {
      heading.firstChild!.textContent = publicTitle;
      document.title = publicTitle + " · Algorithme";
      for (const a of root.parentElement!.querySelectorAll<HTMLAnchorElement>(
        ".challenge-nav a",
      )) {
        if (a.hash.endsWith("/race/public"))
          a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      }
    }
    const memory = new Map<string, string>();
    const path = "#" + initial.settings.track + "/race/" + id;
    history.replaceState(history.state, "", path);
    let state = initial,
      offset = state.now - performance.now(),
      lastPhase = "",
      lastRoster = "",
      lastControl = "",
      lastRound = 0;
    let view = new AbortController(),
      refresh: ((s: Snapshot) => void) | undefined;
    let polling = false,
      leaving = false,
      network = false;
    const top = el("div", "", "race-top");
    const phase = el("strong"),
      timer = el("strong", "", "race-clock");
    timer.role = "timer";
    const info = el("div");
    info.append(phase, el("span", settings(state.settings)));
    top.append(info, timer);
    const announce = el("p", "", "race-winner");
    announce.role = "status";
    const notice = el("p", "", "race-notice");
    notice.role = "status";
    const area = el("div", "", "race-arena"),
      players = el("div", "", "race-players");
    const lobby = el("div", "", "race-lobby"),
      controls = row(),
      emotes = row();
    const leave = action(
      t("Leave room", "Quitter"),
      () => void send({ op: "leave" }),
      "plain race-leave",
    );
    const roster = el("section", "", "race-roster");
    roster.append(el("h2", t("Players", "Joueurs")), players, emotes);
    for (const [reaction, emoji] of Object.entries(reactions)) {
      const b = action(emoji, () => void send({ op: "react", reaction }));
      b.ariaLabel = {
        wave: t("Wave", "Saluer"),
        cheer: t("Applaud", "Applaudir"),
        gg: t("Well played", "Bien joué"),
      }[reaction]!;
      emotes.append(b);
    }
    const share = row();
    const secret = el("code", id);
    const copy = action(t("Copy invite", "Copier l’invitation"), async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        notice.textContent = t("Invite copied.", "Invitation copiée.");
      } catch {
        notice.textContent = t(
          "Share the room code above.",
          "Partage le code du salon.",
        );
      }
    });
    share.append(secret, copy);
    lobby.append(
      share,
      mark(rules()),
      mark(
        t(
          "Join before the countdown or lobby expiry. One submission at a time, 3 seconds apart. Only the judge receives your code.",
          "Rejoins le salon avant son expiration ou le compte à rebours. Un envoi à la fois, toutes les 3 secondes. Seul le correcteur reçoit ton code.",
        ),
      ),
    );
    const footer = row();
    footer.append(
      leave,
      link(
        t("Back to Challenges", "Retour aux défis"),
        "#" + initial.settings.track,
      ),
    );
    const banner = el("div", "", "race-banner");
    banner.append(top, announce);
    main.replaceChildren(banner, notice, lobby, controls, area, roster, footer);
    function confirmBlock(p: Seat) {
      const modal = el("dialog", "", "race-dialog");
      const title = el("h2", t("Block ", "Bloquer ") + alias(p) + " ?");
      modal.ariaLabel = title.textContent;
      modal.append(
        title,
        mark(
          t(
            "This hides reactions both ways and prevents future public matches together. The current race continues.",
            "Les réactions seront masquées des deux côtés. Vous ne serez plus associés en course publique. La partie en cours continue.",
          ),
        ),
        action(t("Cancel", "Annuler"), () => modal.close()),
        action(
          t("Block player", "Bloquer le joueur"),
          () => {
            void send({ op: "block", seat: p.seat });
            modal.close();
          },
          "primary race-block-send",
        ),
      );
      root.append(modal);
      modal.onclose = () => modal.remove();
      modal.showModal();
    }
    function report(p: Seat) {
      const modal = el("dialog", "", "race-dialog");
      const title = el("h2", t("Report ", "Signaler ") + alias(p));
      modal.ariaLabel = title.textContent;
      const choices = select(t("Reason", "Motif"), [
        t("Conduct", "Comportement"),
        t("Fairness", "Équité"),
        t("Other", "Autre"),
      ]);
      modal.append(
        title,
        choices.parent,
        action(t("Cancel", "Annuler"), () => modal.close()),
        action(
          t("Send report", "Signaler"),
          () => {
            void send({
              op: "report",
              seat: p.seat,
              reason: ["conduct", "fairness", "other"][
                choices.box.selectedIndex
              ],
            });
            modal.close();
          },
          "primary race-report-send",
        ),
      );
      root.append(modal);
      modal.onclose = () => modal.remove();
      modal.showModal();
    }
    async function send(
      data: { op?: string } & Record<string, unknown>,
    ): Promise<string> {
      if (signal.aborted || leaving) return "closed";
      if (data.op === "leave") leaving = true;
      try {
        const next = await client.send({
          ...data,
          ...(data.op === "watch" ? {} : { round: state.round }),
          code: id,
        });
        if (signal.aborted) return "closed";
        if (data.op === "leave") {
          location.hash =
            state.settings.track + (casual ? "/race/public" : "/race");
          return "";
        }
        if (data.op === "block")
          notice.textContent = t(
            "Player blocked. Their reactions are hidden and you won’t be matched together again.",
            "Joueur bloqué. Ses réactions sont masquées et vous ne serez plus associés en course publique.",
          );
        if (data.op === "report")
          notice.textContent = t("Report recorded.", "Signalement enregistré.");
        if (data.op !== "watch" || network) error.textContent = "";
        network = false;
        render(next);
        return "";
      } catch (e) {
        if (data.op === "leave") leaving = false;
        const key = reason(e);
        if (!signal.aborted) {
          network = key === "offline";
          if (
            data.op === "watch" &&
            ["missing", "signin", "disabled", "closed"].includes(key)
          ) {
            leaving = true;
            view.abort();
            main.replaceChildren(
              link(
                t("Back to rooms", "Retour aux salons"),
                "#" + track + "/race",
              ),
            );
          }
          error.textContent = network
            ? t(
                "Reconnecting. The clock keeps running.",
                "Reconnexion. Le temps continue de s’écouler.",
              )
            : message(key);
        }
        return key;
      }
    }
    function render(next: Snapshot) {
      if (
        next.now < state.now ||
        next.round < state.round ||
        signal.aborted ||
        leaving
      )
        return;
      state = next;
      offset = state.now - performance.now();
      const { phase: stage, roster: all, round } = state;
      const me = all.find((p) => p.seat === state.me)!;
      const waiting = stage === "lobby",
        finished = stage === "done" || stage === "void";
      const winners = all.filter((p) => p.winner).map(alias);
      const label =
        stage === "void"
          ? message("fault")
          : winners.length
            ? (winners.length > 1
                ? t("Shared win · ", "Victoire partagée · ")
                : t("First correct · ", "Première réponse correcte · ")) +
              winners.join(" + ")
            : finished
              ? t(
                  "No correct submissions. Try it together in practice.",
                  "Aucune réponse correcte. Reprends le défi en entraînement.",
                )
              : "";
      if (announce.textContent !== label) announce.textContent = label;
      if (stage !== lastPhase || round !== lastRound) {
        const changed = lastRound !== round;
        if (changed) memory.clear();
        if (lastPhase) notice.textContent = "";
        lastPhase = stage;
        lastRound = round;
        lobby.hidden = !waiting;
        const names = {
          lobby: t("Lobby", "Salon"),
          countdown: t("Get ready", "Prépare-toi"),
          running: t("Race in progress", "En course"),
          judging: t("Final checks", "Dernières vérifications"),
          done: t("Finish", "Résultats"),
          void: t("Round void", "Manche annulée"),
        };
        phase.textContent =
          t("Round ", "Manche ") + round + " · " + names[stage];
        phase.role = "status";
        root.classList.toggle("racing", !waiting && !finished);
        if (changed || !refresh || finished || waiting) {
          view.abort();
          view = new AbortController();
          area.replaceChildren();
          refresh = undefined;
          if (state.problem) {
            refresh = play(area, state, view.signal, memory, send);
            if (stage === "running" && !root.querySelector("dialog[open]")) {
              const title = area.querySelector("h2")!;
              title.tabIndex = -1;
              title.focus({ preventScroll: true });
              banner.scrollIntoView({ block: "nearest" });
            }
          }
        }
      }
      const key = [
        stage,
        round,
        me.again,
        me.host,
        me.ready,
        state.locked,
        all.length,
        all.every((p) => p.ready),
      ].join("/");
      if (key !== lastControl) {
        const focus = controls.contains(document.activeElement);
        lastControl = key;
        controls.replaceChildren();
        if (waiting) {
          const ready = action(
            me.ready ? t("Ready ✓", "Prêt ✓") : t("Ready up", "Je suis prêt"),
            () => void send({ op: "ready", value: !me.ready }),
            "primary race-ready",
          );
          ready.setAttribute("aria-pressed", String(me.ready));
          controls.append(ready);
          if (me.host) {
            const start = action(
              t("Start countdown", "Démarrer"),
              () => void send({ op: "start" }),
              "primary race-start",
            );
            start.disabled = all.length < 2 || !all.every((p) => p.ready);
            const locked = state.locked;
            controls.append(
              action(
                locked
                  ? t("Unlock", "Déverrouiller")
                  : t("Lock room", "Verrouiller"),
                () => void send({ op: "lock", value: !locked }),
                "plain race-lock",
              ),
              start,
            );
          } else
            controls.append(
              mark(t("Waiting for the host.", "En attente de l’hôte.")),
            );
        } else if (finished && casual) {
          const again = link(
            t("Find another match", "Chercher une autre partie"),
            "#" + state.settings.track + "/race/public",
          );
          again.className = "queue-again";
          controls.append(again);
        } else if (finished) {
          const again = action(
            me.again
              ? t("Cancel rematch", "Annuler la revanche")
              : t("Rematch", "Revanche"),
            () => void send({ op: "rematch", value: !me.again }),
            "primary race-rematch",
          );
          again.setAttribute("aria-pressed", String(me.again));
          controls.append(
            again,
            mark(
              t(
                "Everyone must agree before returning to the lobby.",
                "Le retour au salon nécessite l’accord de chaque joueur.",
              ),
            ),
          );
        }
        if (focus)
          controls.querySelector("button")?.focus({ preventScroll: true });
      }
      const listKey = JSON.stringify([stage, all]);
      if (lastRoster !== listKey) {
        lastRoster = listKey;
        const focus =
          document.activeElement instanceof HTMLElement
            ? document.activeElement.dataset.raceControl
            : undefined;
        players.replaceChildren();
        for (const p of all) {
          const player = el("div", "", "race-player");
          const status = {
            waiting: p.ready ? t("Ready", "Prêt") : t("Waiting", "En attente"),
            solving: finished
              ? t("Unsolved", "Non résolu")
              : t("Solving", "En cours"),
            submitted: t("Submitted", "Envoyé"),
            finished: t("Correct", "Correct"),
            left: t("Left", "Parti"),
          };
          player.append(
            el(
              "strong",
              alias(p) +
                (p.host ? t(" · Host", " · Hôte") : "") +
                (p.seat === me.seat ? t(" · You", " · Toi") : "") +
                (p.reaction ? " " + reactions[p.reaction] : ""),
            ),
            el(
              "span",
              (finished && p.again
                ? t("Wants a rematch", "Souhaite une revanche")
                : status[p.state]) +
                (p.time !== null
                  ? " · " + (p.time / 1000).toFixed(3) + " s"
                  : ""),
            ),
          );
          if (p.seat !== me.seat && !p.retired) {
            const flag = action(
              t("Report", "Signaler"),
              () => report(p),
              "plain race-report",
            );
            flag.dataset.raceControl = "report" + p.seat;
            flag.ariaLabel = flag.textContent + " " + alias(p);
            player.append(flag);
            if (casual) {
              if (p.blocked) player.append(mark(t("Blocked", "Bloqué")));
              else {
                const block = action(
                  t("Block", "Bloquer"),
                  () => confirmBlock(p),
                  "plain race-block",
                );
                block.dataset.raceControl = "block" + p.seat;
                block.ariaLabel = block.textContent + " " + alias(p);
                player.append(block);
              }
            }
            if (me.host && waiting) {
              const remove = action(
                t("Remove", "Exclure"),
                () => void send({ op: "remove", seat: p.seat }),
                "plain race-remove",
              );
              remove.dataset.raceControl = "remove" + p.seat;
              remove.ariaLabel = remove.textContent + " " + alias(p);
              player.append(remove);
            }
          }
          players.append(player);
        }
        if (focus)
          Array.from(players.querySelectorAll("button"))
            .find((b) => b.dataset.raceControl === focus)
            ?.focus({ preventScroll: true });
      }
      refresh?.(state);
      tick();
    }
    async function poll() {
      if (
        polling ||
        signal.aborted ||
        leaving ||
        (casual && (state.phase === "done" || state.phase === "void"))
      )
        return;
      polling = true;
      await send({ op: "watch" });
      polling = false;
    }
    let lastTick = "";
    function tick() {
      const now = performance.now() + offset;
      const end =
        state.phase === "lobby"
          ? state.expires
          : state.phase === "countdown"
            ? state.starts
            : state.phase === "running"
              ? state.ends
              : null;
      const value = end === null ? "" : time(end - now);
      if (timer.textContent !== value) timer.textContent = value;
      if (value === "0:00" && value !== lastTick) void poll();
      lastTick = value;
    }
    render(initial);
    const ticks = setInterval(tick, 200),
      polls = setInterval(poll, 1500);
    signal.addEventListener(
      "abort",
      () => {
        view.abort();
        clearInterval(ticks);
        clearInterval(polls);
        root.querySelector("dialog")?.close();
      },
      { once: true },
    );
    window.addEventListener("online", poll, { signal });
    document.addEventListener("visibilitychange", poll, { signal });
  }
}
