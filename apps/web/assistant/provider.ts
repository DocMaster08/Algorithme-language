import {
  hostedRequest,
  messages,
  responseFormat,
  type RequestData,
} from "./contract.js";

export const api = "/api/exercises";
export type Provider = "groq" | "gemini" | "ollama" | "manual";

type Automatic = Exclude<Provider, "manual">;

function serverInput(provider: Automatic, data: RequestData): RequestData {
  const { provider: _, ...exercise } = data;
  return provider === "gemini" ? { ...exercise, provider } : exercise;
}

export function providerRequest(provider: Automatic, data: RequestData) {
  return provider === "ollama"
    ? {
        model: "qwen2.5-coder:7b",
        stream: false,
        format: responseFormat(data),
        messages: messages(data).map((m) =>
          m.role === "system"
            ? {
                ...m,
                content:
                  m.content +
                  "\nJSON Schema\n" +
                  JSON.stringify(responseFormat(data)),
              }
            : m,
        ),
        options: { temperature: 0.1, num_ctx: 12288, num_predict: 6000 },
      }
    : hostedRequest(serverInput(provider, data));
}

export async function generate(
  provider: Automatic,
  data: RequestData,
  signal: AbortSignal,
): Promise<string> {
  const local = provider === "ollama";
  const url = local ? "http://localhost:11434/api/chat" : api;
  const body = local
    ? providerRequest(provider, data)
    : serverInput(provider, data);
  const timeout = AbortSignal.timeout(local ? 600000 : 65000);
  let response: Response;
  try {
    const token =
      !local && import.meta.env.VITE_SUPABASE_URL
        ? await (await import("../src/account/client.js")).accessToken()
        : undefined;
    response = await fetch(url, {
      method: "POST",
      signal: AbortSignal.any([signal, timeout]),
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw Error(timeout.aborted ? "timeout" : local ? "local" : "network");
  }
  const reply = await response.json().catch(() => null);
  if (!response.ok) {
    if (local) throw Error("local");
    if (response.status === 401) throw Error("signin");
    if (reply?.error === "privacy") throw Error("privacy");
    if (reply?.error === "busy") throw Error("busy");
    if (response.status === 429) throw Error("quota");
    if (response.status === 503) throw Error("disabled");
    if (reply?.error === "size") throw Error("large");
    if (response.status === 504) throw Error("timeout");
    throw Error("provider");
  }
  if (!local) return JSON.stringify(reply);
  if (reply?.done_reason === "length") throw Error("large");
  if (typeof reply?.message?.content !== "string") throw Error("format");
  return reply.message.content;
}
