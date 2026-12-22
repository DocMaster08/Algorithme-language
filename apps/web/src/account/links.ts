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
export function rememberPage() {
  try {
    localStorage.setItem(
      returnKey,
      location.pathname.split("/").pop() + location.hash,
    );
  } catch {
    /* The library is the default destination. */
  }
}

export function destination(base: URL, page: string | null, success: boolean) {
  // Allow only app pages. Never use a redirect URL supplied by the callback.
  const route =
    page && /^(learn|practice|challenges)\.html(#[^?#]*)?$/.test(page)
      ? page
      : "challenges.html";
  const target = new URL("./" + route, base);
  target.searchParams.set("account", success ? "1" : "expired");
  return target;
}

export function emailCallback(page: URL) {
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

// Supabase sends both signup and returning-user links to the site root.
// The Playground has no account bootstrap, so finish before its editor loads.
export async function finishEmailLink() {
  const page = new URL(location.href);
  const callback = emailCallback(page);
  if (!callback || !configured) return false;
  history.replaceState(null, "", page.pathname);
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
  let route = null;
  try {
    route = localStorage.getItem(returnKey);
    if (success) localStorage.removeItem(returnKey);
  } catch {
    /* Fall back to Challenges. */
  }
  location.replace(destination(page, route, success));
  return true;
}
