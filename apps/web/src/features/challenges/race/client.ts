import { accessToken, user } from "../../../account/client.js";
import { newId } from "../../../account/id.js";
import type { Snapshot } from "../../../../race/contract.js";
export type Client = {
  synthetic: boolean;
  send: (body: object) => Promise<Snapshot>;
};
export async function connect(signal: AbortSignal): Promise<Client> {
  const response = await fetch("/api/races", {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
    cache: "no-store",
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("json"))
    throw Error("disabled");
  const config = await response.json();
  if (!config.available) throw Error("disabled");
  const synthetic =
    config.synthetic === true && location.hostname === "127.0.0.1";
  let token = "";
  if (synthetic) {
    const key = "race-demo-player";
    token = sessionStorage.getItem(key) ?? "demo-" + newId();
    sessionStorage.setItem(key, token);
  } else if (!user) throw Error("signin");
  return {
    synthetic,
    async send(body) {
      const auth = synthetic ? token : await accessToken();
      if (!auth) throw Error("signin");
      const res = await fetch("/api/races", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer " + auth,
        },
        body: JSON.stringify(body),
        cache: "no-store",
        signal: AbortSignal.any([signal, AbortSignal.timeout(18000)]),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error ?? "offline");
      return data;
    },
  };
}
