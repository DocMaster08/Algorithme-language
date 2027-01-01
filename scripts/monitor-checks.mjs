// Anonymous, read-only checks. No student data, AI generation or redirects.
// Keep response content, query strings, cookies and exception text out of logs.
const origin = "https://web-eight-iota-37.vercel.app";
export async function monitor(fetcher, expected, log = console) {
  let healthy = true;
  async function check(path, kind) {
    const response = await fetcher(origin + path, {
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });
    if (
      response.status !== 200 ||
      !response.headers.get("content-type")?.includes(kind)
    )
      throw Error();
    return response;
  }
  const screens = [
    "/",
    "/learn.html",
    "/practice.html",
    "/challenges.html",
    "/profile.html",
    "/privacy.html",
  ];
  for (const path of [...screens, "/api/exercises", "/api/races"]) {
    try {
      if (path === "/api/races") {
        const response = await check(path, "application/json");
        const status = await response.json();
        const enabled = expected !== "closed";
        const matching = expected === "public" || expected === "paused";
        if (
          !["closed", "private", "paused", "public"].includes(expected) ||
          !/(?:^|,)\s*no-store\s*(?:,|$)/i.test(
            response.headers.get("cache-control") ?? "",
          ) ||
          status?.synthetic !== false ||
          status.available !== enabled ||
          (status.matchmaking === undefined ? false : status.matchmaking) !==
            matching ||
          (enabled
            ? status.accepting !== (expected === "public")
            : status.accepting !== undefined)
        )
          throw Error();
      } else if (path === "/api/exercises") {
        const response = await check(path, "application/json");
        const status = await response.json();
        if (
          typeof status?.available !== "boolean" ||
          ((status.available || status.gemini) &&
            status.requiresAccount !== true) ||
          !response.headers.get("cache-control")?.includes("no-store")
        )
          throw Error();
      } else {
        const response = await check(path, "text/html");
        if (
          !response.headers
            .get("content-security-policy")
            ?.includes("frame-ancestors 'none'")
        )
          throw Error();
        const html = await response.text();
        const asset = html.match(
          /<script\b[^>]*\bsrc=["'](?:\.?\/)?(assets\/[\w.-]+\.js)["']/i,
        )?.[1];
        if (!asset) throw Error();
        const script = await check("/" + asset, "javascript");
        if (!(await script.text()).trim()) throw Error();
      }
      log.log("Healthy", path);
    } catch {
      log.error("Release check failed", path);
      healthy = false;
    }
  }
  return healthy;
}
