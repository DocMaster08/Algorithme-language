// Read-only checks. No accounts, student data, provider calls or redirects.
// Keep response content, query strings, cookies and exception text out of logs.
const origin = "https://web-eight-iota-37.vercel.app";
async function check(path, kind) {
  const response = await fetch(origin + path, {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!response.ok || !response.headers.get("content-type")?.includes(kind))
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
for (const path of [...screens, "/api/exercises"]) {
  try {
    if (path === "/api/exercises") {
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
    console.log("Healthy", path);
  } catch {
    console.error("Release check failed", path);
    process.exitCode = 1;
  }
}
