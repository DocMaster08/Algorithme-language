import type { SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export const configured = !!(url && key);
export const projectHost = () => new URL(url).host;
export async function createAccountClient() {
  const { createClient } = await import("@supabase/supabase-js");
  return createClient(url, key, {
    auth: { flowType: "pkce", detectSessionInUrl: false },
  });
}

const returnKey = "algo.email.return";
const googleReturnKey = "algo.google.return";
function currentPage() {
  const page = location.pathname.split("/").pop() || "index.html";
  const lesson = new URL(location.href).searchParams.get("lesson");
  return (
    page +
    (page === "index.html" && lesson && /^[\w.-]+$/.test(lesson)
      ? "?lesson=" + lesson
      : "") +
    location.hash
  );
}
export const signInRedirect = () => new URL("./", location.href).href;

// OAuth returns to the initiating tab. Email links may open in a new tab.
export async function startGoogleSignIn(
  auth: Pick<SupabaseClient["auth"], "signInWithOAuth">,
) {
  const { data, error } = await auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: signInRedirect(), skipBrowserRedirect: true },
  });
  if (error || !data.url) throw error ?? Error("Missing Google sign-in URL");
  sessionStorage.setItem(googleReturnKey, currentPage());
  location.assign(data.url);
}

export function clearGoogleReturn() {
  try {
    const page = sessionStorage.getItem(googleReturnKey);
    sessionStorage.removeItem(googleReturnKey);
    return page;
  } catch {
    return null;
  }
}

export function rememberPage() {
  try {
    localStorage.setItem(returnKey, currentPage());
  } catch {
    /* The library is the default destination. */
  }
}

export function destination(
  base: URL,
  page: string | null,
  success: boolean,
  provider: "google" | "email" = "email",
) {
  // Allow only app pages. Never use a redirect URL supplied by the callback.
  const route =
    page &&
    /^(?:(?:learn|practice|challenges|profile|privacy)\.html|index\.html(?:\?lesson=[\w.-]+)?)(?:#[\w./-]*)?$/.test(
      page,
    )
      ? page
      : "challenges.html";
  const target = new URL("./" + route, base);
  target.searchParams.set(
    "account",
    success ? "1" : provider === "google" ? "google-failed" : "expired",
  );
  return target;
}

export function signInCallback(page: URL) {
  const fragment = new URLSearchParams(page.hash.slice(1));
  // Earlier links used a token fragment with no PKCE request. Ask for a
  // fresh link instead of importing credentials from an unsolicited URL.
  if (
    fragment.has("access_token") ||
    [fragment, page.searchParams].some(
      (params) => params.has("error") || params.has("error_code"),
    )
  )
    return { code: null };
  if (page.searchParams.has("code"))
    return { code: page.searchParams.get("code") };
}

// Supabase sends both Google and email sign-ins to the site root.
// Finish before opening a profile or evaluating any editor module.
export async function finishSignIn() {
  const page = new URL(location.href);
  const googlePage = clearGoogleReturn();
  const callback = signInCallback(page);
  if (!callback) return false;
  history.replaceState(null, "", page.pathname);
  if (!configured) return false;
  let success = false;
  if (callback.code) {
    try {
      const api = await createAccountClient();
      const { data, error } = await api.auth.exchangeCodeForSession(
        callback.code,
      );
      success = !error && !!data.session;
    } catch {
      /* The sign-in dialog provides a retry. */
    }
  }
  let route = googlePage;
  try {
    route ??= localStorage.getItem(returnKey);
    localStorage.removeItem(returnKey);
  } catch {
    /* Fall back to Challenges. */
  }
  location.replace(
    destination(page, route, success, googlePage ? "google" : "email"),
  );
  return true;
}
