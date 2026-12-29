import { user } from "../../../account/client.js";
import { t } from "../../learn/journal.js";
import { action, el } from "../publication.js";
import { acquireDesk, historyOnDevice, persist } from "./records.js";
import { expire, startAttempt, type Attempt } from "./attempt.js";
import type { Paper } from "./generate.js";
import type { Track } from "../../learn/basics/outline.js";
import { mountDesk } from "./desk.js";

// A failed save survives a language or route change in this document.
// Never switch to another profile's store or send the paper to sync.
const memory = new Map<string, Attempt>();
export async function attempts() {
  const rows = await historyOnDevice();
  return [...memory.values(), ...rows.filter((a) => !memory.has(a.id))];
}

export async function openDesk(
  root: HTMLElement,
  tracks: Record<Track, string>,
  signal: AbortSignal,
  target: Paper | string,
  reopen: () => void,
) {
  if (signal.aborted) return;
  const panel = el("div", "", "exam desk-loading");
  root.replaceChildren(panel);
  panel.append(el("p", t("Opening exam…", "Ouverture de l’examen…")));
  const retry = (msg: string) => {
    if (signal.aborted) return;
    const go = el("a", t("Back to Challenges", "Retour aux défis"));
    go.href =
      "#" +
      (typeof target === "string"
        ? location.hash.split("/")[0]!.slice(1)
        : target.settings.track);
    panel.replaceChildren(
      el("p", msg),
      action(
        t("Try again", "Réessayer"),
        () => void openDesk(root, tracks, signal, target, reopen),
      ),
      go,
    );
  };
  let release: (() => void) | null;
  try {
    release = await acquireDesk(user?.id ?? "guest");
  } catch {
    retry(
      t(
        "This browser cannot lock an exam tab. Use a secure browser window or the printable paper.",
        "Impossible de verrouiller cet onglet. Utilise une fenêtre sécurisée ou le sujet imprimable.",
      ),
    );
    return;
  }
  if (!release) {
    retry(
      t(
        "Another tab holds the exam. Close it or leave the workspace there, then try again.",
        "La copie est ouverte dans un autre onglet. Ferme-le ou quitte l’examen dans cet onglet, puis réessaie.",
      ),
    );
    return;
  }
  if (signal.aborted) {
    release();
    return;
  }
  const life = new AbortController();
  const ended = () => {
    life.abort();
    release();
  };
  signal.addEventListener("abort", ended, { once: true });
  window.addEventListener("pagehide", ended, {
    once: true,
    signal: life.signal,
  });
  window.addEventListener(
    "pageshow",
    (event) => {
      if (event.persisted && life.signal.aborted) reopen();
    },
    { signal },
  );
  try {
    // Read again under the lock. Two previews can be open when Start is pressed.
    const saved = await historyOnDevice();
    if (life.signal.aborted) return;
    const rows = [
      ...memory.values(),
      ...saved.filter((a) => !memory.has(a.id)),
    ];
    const active = rows.find((a) => !a.submitted);
    const found =
      active ??
      (typeof target === "string"
        ? rows.find((a) => a.id === target)
        : undefined);
    if (!found && typeof target === "string") {
      ended();
      retry(
        t(
          "This exam is not on this device or profile.",
          "Cette copie est absente de cet appareil ou profil.",
        ),
      );
      return;
    }
    const initial = found ?? startAttempt(target as Paper, Date.now());
    const current = expire(initial, Date.now());
    const track = current.paper.settings.track;
    history.replaceState(
      history.state,
      "",
      "#" + track + "/exam/" + current.id,
    );
    let created = saved.some((row) => row.id === current.id);
    let creating = false;
    let serial = 0;
    let unsafe = false;
    window.addEventListener(
      "beforeunload",
      (e) => {
        if (unsafe) {
          e.preventDefault();
          e.returnValue = true;
        }
      },
      { signal: life.signal },
    );
    function write(
      a: Attempt,
      status: (v: "saving" | "saved" | "error") => void,
    ) {
      if (life.signal.aborted) return;
      const next = ++serial;
      const create = !created && !creating;
      if (create) creating = true;
      memory.set(a.id, a);
      status("saving");
      void persist(a, create)
        .then(() => {
          created = true;
          if (next !== serial) return;
          unsafe = false;
          if (memory.get(a.id) === a) memory.delete(a.id);
          if (!life.signal.aborted) status("saved");
        })
        .catch(() => {
          if (create) creating = false;
          if (next !== serial) return;
          unsafe = true;
          if (!life.signal.aborted) status("error");
        });
    }
    mountDesk(
      root,
      current,
      tracks[track],
      life.signal,
      write,
      !found || initial !== current || memory.has(current.id),
    );
  } catch {
    ended();
    root.replaceChildren(panel);
    retry(
      t(
        "Unable to restore the exam. Keep this profile and retry without clearing browser data.",
        "Impossible de restaurer la copie. Garde ce profil et réessaie sans effacer les données du navigateur.",
      ),
    );
  }
}
