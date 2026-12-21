import type { SupabaseClient, User } from "@supabase/supabase-js";
import { database, startProfile } from "../features/challenges/storage.js";
import { guestWork, synchronize, type Cloud } from "./sync.js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export const configured = !!(url && key);
export let client: SupabaseClient | undefined;
export let user: User | undefined;
export let status:
  | "guest"
  | "saving"
  | "saved"
  | "pending"
  | "offline"
  | "changed"
  | "unavailable" = "guest";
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

export function sync(pull: boolean, copy = false) {
  const action = pending.then(async () => {
    if (!db || !cloud) throw Error("unavailable");
    state("saving");
    try {
      await synchronize(db, cloud, pull, copy ? await guestWork() : undefined);
      state(timer === undefined ? "saved" : "pending");
    } catch (e) {
      state(
        e instanceof Error && e.message === "changed" ? "changed" : "offline",
      );
      throw e;
    }
  });
  pending = action.catch(() => {});
  return action;
}

function schedule() {
  state("pending");
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    timer = undefined;
    void sync(false).catch(() => {});
  }, 1500);
}

export async function boot() {
  if (!configured) return;
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const api = (client = createClient(url, key, {
      auth: { detectSessionInUrl: false },
    }));
    const session = (await api.auth.getSession()).data.session;
    user = session?.user;
    const id = user?.id;
    // Switching identities always recreates the in-memory journal and library.
    api.auth.onAuthStateChange((_event, next) => {
      if (next?.user.id !== id) {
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
      if (
        event.persisted &&
        (await api.auth.getSession()).data.session?.user.id !== id
      )
        window.location.reload();
    });
    if (!id) return;
    db = await database(new URL(url).host + "-" + id);
    cloud = service(api, id);
    await sync(true).catch(() => {});
    await startProfile(db, schedule);
    window.addEventListener("online", schedule);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
        void sync(false).catch(() => {});
      }
    });
  } catch {
    // Never open the guest store under a signed-in identity.
    if (user) {
      const host = document.getElementById("app")!;
      host.textContent =
        "Account storage unavailable. Enable site storage and reload. / Stockage indisponible. Autorise le stockage et recharge la page.";
      const out = document.createElement("button");
      out.textContent = "Sign out / Se déconnecter";
      out.onclick = () => client?.auth.signOut({ scope: "local" });
      host.append(out);
      throw Error("Profile storage unavailable");
    }
    state("unavailable");
  }
}

export async function accessToken() {
  if (!client || !user) return;
  const { data } = await client.auth.getSession();
  if (data.session?.user.id === user.id) return data.session.access_token;
}
