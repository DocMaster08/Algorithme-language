import { afterEach, expect, it, vi } from "vitest";
import { destination, signInCallback } from "../src/account/links.js";

const home = new URL("https://example.test/?code=one-time");
it("keeps lesson routes separate from email callbacks", () => {
  for (const hash of [
    "#course",
    "#fac/library",
    "#read/12",
    "#fac/local.email.1",
  ])
    expect(signInCallback(new URL(hash, home.origin))).toBeUndefined();
  expect(signInCallback(home)).toEqual({ code: "one-time" });
  expect(
    signInCallback(
      new URL(
        "/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired&sb=",
        home,
      ),
    ),
  ).toEqual({ code: null });
  expect(signInCallback(new URL("/?error_code=otp_expired", home))).toEqual({
    code: null,
  });
  expect(signInCallback(new URL("/#access_token=legacy", home))).toEqual({
    code: null,
  });
});
it("returns to the previous exercise without forwarding a sign-in code", () => {
  expect(destination(home, "challenges.html#fac/library", true).href).toBe(
    "https://example.test/challenges.html?account=1#fac/library",
  );
  for (const path of [
    null,
    "https://another.test",
    "//another.test",
    "learn.html?code=secret",
    "../other.html",
  ]) {
    expect(destination(home, path, false).href).toBe(
      "https://example.test/challenges.html?account=expired",
    );
  }
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.doUnmock("@supabase/supabase-js");
  vi.resetModules();
});
it.each([true, false])(
  "cleans the callback before exchanging it and routes the result (success=%s)",
  async (success) => {
    vi.resetModules();
    vi.stubEnv("VITE_SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    const replaceState = vi.fn(),
      replace = vi.fn();
    vi.stubGlobal("location", { href: home.href, replace });
    vi.stubGlobal("history", { replaceState });
    vi.stubGlobal("localStorage", {
      getItem: () => "learn.html#course",
      removeItem: vi.fn(),
    });
    const exchangeCodeForSession = vi
      .fn()
      .mockResolvedValue(
        success
          ? { data: { session: {} }, error: null }
          : { data: { session: null }, error: new Error("expired") },
      );
    const createClient = vi.fn(() => ({ auth: { exchangeCodeForSession } }));
    vi.doMock("@supabase/supabase-js", () => ({ createClient }));
    const { finishSignIn } = await import("../src/account/links.js");
    expect(await finishSignIn()).toBe(true);
    expect(createClient).toHaveBeenCalledWith(
      "https://project.supabase.co",
      "sb_publishable_test",
      { auth: { flowType: "pkce", detectSessionInUrl: false } },
    );
    expect(replaceState).toHaveBeenCalledWith(null, "", "/");
    expect(replaceState).toHaveBeenCalledBefore(exchangeCodeForSession);
    expect(exchangeCodeForSession).toHaveBeenCalledWith("one-time");
    expect(replace.mock.calls[0]![0].href).toBe(
      "https://example.test/learn.html?account=" +
        (success ? "1" : "expired") +
        "#course",
    );
  },
);

it.each(["success", "denied", "exchange failed"])(
  "returns from Google to the initiating tab (%s)",
  async (outcome) => {
    vi.resetModules();
    vi.stubEnv("VITE_SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    const location = {
      href: "https://example.test/challenges.html?account=1#fac/library",
      pathname: "/challenges.html",
      hash: "#fac/library",
      assign: vi.fn(),
      replace: vi.fn(),
    };
    vi.stubGlobal("location", location);
    const replaceState = vi.fn();
    vi.stubGlobal("history", { replaceState });
    const tab = new Map<string, string>();
    vi.stubGlobal("sessionStorage", {
      getItem: (key: string) => tab.get(key) ?? null,
      setItem: (key: string, value: string) => tab.set(key, value),
      removeItem: (key: string) => tab.delete(key),
    });
    vi.stubGlobal("localStorage", {
      getItem: () => "learn.html#course",
      removeItem: vi.fn(),
    });
    const url = "https://project.supabase.co/auth/v1/authorize?provider=google";
    const signInWithOAuth = vi
      .fn()
      .mockResolvedValue({ data: { url }, error: null });
    const exchangeCodeForSession = vi
      .fn()
      .mockResolvedValue(
        outcome === "success"
          ? { data: { session: {} }, error: null }
          : { data: { session: null }, error: Error("expired") },
      );
    vi.doMock("@supabase/supabase-js", () => ({
      createClient: () => ({ auth: { exchangeCodeForSession } }),
    }));
    const { startGoogleSignIn, finishSignIn } =
      await import("../src/account/links.js");
    await startGoogleSignIn({ signInWithOAuth });
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo: "https://example.test/",
        skipBrowserRedirect: true,
      },
    });
    expect(location.assign).toHaveBeenCalledWith(url);
    location.href =
      outcome === "denied"
        ? "https://example.test/?error=access_denied&error_description=ignored"
        : home.href;
    expect(await finishSignIn()).toBe(true);
    expect(replaceState).toHaveBeenCalledWith(null, "", "/");
    if (outcome === "denied")
      expect(exchangeCodeForSession).not.toHaveBeenCalled();
    else expect(exchangeCodeForSession).toHaveBeenCalledWith("one-time");
    expect(location.replace.mock.calls[0]![0].href).toBe(
      "https://example.test/challenges.html?account=" +
        (outcome === "success" ? "1" : "google-failed") +
        "#fac/library",
    );
    expect(tab.size).toBe(0);
  },
);

it("does not navigate when Google sign-in fails to start", async () => {
  const assign = vi.fn();
  vi.stubGlobal("location", { href: home.href, assign });
  const signInWithOAuth = vi
    .fn()
    .mockResolvedValue({ data: { url: null }, error: Error("unavailable") });
  const { startGoogleSignIn } = await import("../src/account/links.js");
  await expect(startGoogleSignIn({ signInWithOAuth })).rejects.toThrow(
    "unavailable",
  );
  expect(assign).not.toHaveBeenCalled();
});

it("restores only safe playground lessons, rejecting callback parameters in routes", () => {
  expect(destination(home, "index.html?lesson=loop-1", true).search).toBe(
    "?lesson=loop-1&account=1",
  );
  for (const route of [
    "index.html?lesson=test&code=secret",
    "learn.html#access_token=secret",
    "practice.html#//bad?code=secret",
  ])
    expect(destination(home, route, true).pathname).toBe("/challenges.html");
});
