// Only the hosted API calls this RPC. PostgREST validates the access token
// and the function derives the account from auth.uid(), never the request body.
import { randomUUID } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";

export interface AccountConfig {
  url: string;
  key: string;
}
export async function reserve(
  config: AccountConfig,
  authorization: string | undefined,
  provider: string,
  signal: AbortSignal,
) {
  if (!authorization?.startsWith("Bearer ")) return "signin";
  if (!config.url || !config.key) return "disabled";
  const job_id = randomUUID();
  async function rpc(finish: boolean) {
    const response = await fetch(
      new URL("/rest/v1/rpc/algo_reserve", config.url),
      {
        method: "POST",
        redirect: "error",
        headers: {
          "content-type": "application/json",
          apikey: config.key,
          authorization: authorization!,
        },
        signal: finish
          ? AbortSignal.timeout(2500)
          : AbortSignal.any([signal, AbortSignal.timeout(4000)]),
        body: JSON.stringify({ job_id, model_provider: provider, finish }),
      },
    );
    if ([401, 403].includes(response.status)) return "signin";
    if (!response.ok) throw Error("queue");
    return (await response.json()) as string;
  }
  const release = () => rpc(true).catch(() => {});
  const deadline = Date.now() + 8000;
  try {
    while (!signal.aborted && Date.now() < deadline) {
      const result = await rpc(false);
      if (result === "ready") return release;
      if (result === "signin" || result === "quota") return result;
      if (result !== "queued") break;
      await pause(900, undefined, { signal });
    }
    await release();
    return "busy";
  } catch {
    await release();
    return "disabled";
  }
}
