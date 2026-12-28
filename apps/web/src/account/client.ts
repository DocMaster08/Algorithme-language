import type { SupabaseClient, User } from "@supabase/supabase-js";
import {
  database,
  startProfile,
  localArchive,
  hasLocalWork,
  newerWork,
  startLibrary,
} from "../features/challenges/storage.js";
import { guestWork, synchronize, type Cloud } from "./sync.js";

import {
  configured,
  projectHost,
  createAccountClient,
  finishSignIn,
} from "./links.js";
export { configured };
export let client: SupabaseClient | undefined;
export let user: User | undefined;
export let status:
  | "guest"
  | "saving"
  | "saved"
  | "pending"
  | "capacity"
  | "offline"
  | "changed"
  | "unavailable" = "guest";
let leaving = false;
export const isSigningOut = () => leaving;
let timer: number | undefined;
let db: IDBDatabase | undefined;
let cloud: Cloud | undefined;
let pending = Promise.resolve();

function state(value: typeof status) {
  status = value;
  window.dispatchEvent(new Event("algo-account"));
}
function service(api: SupabaseClient, profile_id: string): Cloud {
  async function rpc(name: string, args: Record<string, unknown>) {
    const { data, error } = await api
      .rpc(name, { profile_id, ...args })
      .abortSignal(AbortSignal.timeout(9000));
    if (
      error &&
      (/Invalid batch/.test(error.message) || error.code === "54000")
    )
      throw Error("capacity");
    if (error) throw error;
    return data;
  }
  return {
    async pull(since_revision) {
      const data = await rpc("algo_pull", { since_revision });
      if (!Number.isSafeInteger(data?.revision) || !data.changes)
        throw Error("data");
      return data;
    },
    save: (expected_revision, changes) =>
      rpc("algo_save", { expected_revision, changes }),
  };
}

export function sync(pull: boolean, copy = false, background = false) {
  if (pull && timer !== undefined) {
    window.clearTimeout(timer);
    timer = undefined;
  }
  const action = pending.then(async () => {
    if (leaving || !db || !cloud) throw Error("unavailable");
    state("saving");
    try {
      await synchronize(
        db,
        cloud,
        pull,
        copy ? await guestWork() : undefined,
        background ? newerWork : undefined,
      );
      state(timer === undefined ? "saved" : "pending");
    } catch (e) {
      state(
        e instanceof Error &&
          (e.message === "capacity" || e.name === "QuotaExceededError")
          ? "capacity"
          : e instanceof Error && e.message === "changed"
            ? "changed"
            : "offline",
      );
      throw e;
    }
  });
  pending = action.catch(() => {});
  return action;
}

function schedule() {
  if (leaving) return;
  state("pending");
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    timer = undefined;
    void sync(false).catch(() => {});
  }, 1500);
}

export async function boot() {
  if (await finishSignIn()) return false;
  if (!configured) return startLibrary();
  try {
    const api = (client = await createAccountClient());
    const sessionResult = await api.auth.getSession();
    if (sessionResult.error) throw sessionResult.error;
    const session = sessionResult.data.session;
    user = session?.user;
    const id = user?.id;
    // Switching identities always recreates the in-memory journal and library.
    api.auth.onAuthStateChange((_event, next) => {
      if (next?.user.id !== id) {
        if (id) document.documentElement.style.visibility = "hidden";
        if (id && !next?.user.id) {
          location.replace("./");
          return;
        }
        if (next?.user.id) {
          try {
            sessionStorage.setItem("algo.welcome", "1");
          } catch {
            /* Optional welcome prompt. */
          }
        }
        window.location.reload();
      }
    });
    window.addEventListener("pageshow", async (event) => {
      if (!event.persisted) return;
      if ((await api.auth.getSession()).data.session?.user.id !== id)
        window.location.reload();
      else document.documentElement.style.visibility = "";
    });
    window.addEventListener("pagehide", (event) => {
      if (event.persisted && id)
        document.documentElement.style.visibility = "hidden";
    });
    if (!id) return startLibrary();
    db = await database(projectHost() + "-" + id);
    cloud = service(api, id);
    // A first sign-in needs its remote snapshot. Returning learners can use
    // their own local copy while sync checks for changes. The transaction
    // compares revisions again before installing any changes on disk.
    const cached = await hasLocalWork(db);
    if (!cached) await sync(true).catch(() => {});
    await startProfile(db, schedule);
    if (cached) void sync(true, false, true).catch(() => {});
    window.addEventListener("online", schedule);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
        void sync(false).catch(() => {});
      }
    });
  } catch (error) {
    // Never open the guest store under a signed-in identity.
    if (user) {
      const host = document.getElementById("app")!;
      host.textContent =
        "Account storage unavailable. Enable site storage and reload. / Stockage indisponible. Autorise le stockage et recharge la page.";
      const out = document.createElement("button");
      out.dataset.signout = "";
      out.textContent = "Sign out / Se déconnecter";
      out.onclick = () => client?.auth.signOut({ scope: "local" });
      host.append(out);
      throw Error("Profile storage unavailable");
    }
    state("unavailable");
    throw error;
  }
}

export async function accessToken() {
  if (!client || !user) return;
  const { data } = await client.auth.getSession();
  if (data.session?.user.id === user.id) return data.session.access_token;
}

export async function leaveDevice(archive?: string) {
  if (!client || !user) throw Error("session");
  leaving = true;
  window.clearTimeout(timer);
  timer = undefined;
  try {
    if (archive !== undefined) {
      await pending;
      await localArchive(user.id, archive);
    }
    try {
      localStorage.removeItem("algo.email.return");
    } catch {
      /* Session removal must remain available. */
    }
    // Local scope removes the browser session before attempting revocation.
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) throw error;
  } catch (error) {
    leaving = false;
    throw error;
  }
}
