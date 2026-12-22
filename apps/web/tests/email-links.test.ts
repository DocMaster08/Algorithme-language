import { afterEach, expect, it, vi } from "vitest";
import { destination, emailCallback } from "../src/account/links.js";

const home = new URL("https://example.test/?code=one-time");
it("keeps lesson routes separate from email callbacks", () => {
  for (const hash of [
    "#course",
    "#fac/library",
    "#read/12",
    "#fac/local.email.1",
  ])
    expect(emailCallback(new URL(hash, home.origin))).toBeUndefined();
  expect(emailCallback(home)).toEqual({ code: "one-time" });
  expect(
    emailCallback(
      new URL(
        "/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired&sb=",
        home,
      ),
    ),
  ).toEqual({ code: null });
  expect(emailCallback(new URL("/?error_code=otp_expired", home))).toEqual({
    code: null,
  });
  expect(emailCallback(new URL("/#access_token=legacy", home))).toEqual({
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
    const { finishEmailLink } = await import("../src/account/links.js");
    expect(await finishEmailLink()).toBe(true);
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
