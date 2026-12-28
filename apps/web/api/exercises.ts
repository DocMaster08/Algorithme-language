/// <reference types="node" />

import { reserve, type AccountConfig } from "../assistant/queue.js";
import type { IncomingMessage, ServerResponse } from "node:http";
import {
  requestSchema,
  containsPersonalData,
  splitSheet,
  MAX_REPLY,
  MAX_QUESTIONS,
  hostedRequest,
} from "../assistant/contract.js";

const groqEndpoint = "https://api.groq.com/openai/v1/chat/completions";
const geminiEndpoint =
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const maxBytes = 48000;
async function readRequest(req: IncomingMessage & { body?: unknown }) {
  if (Number(req.headers["content-length"]) > maxBytes) throw Error();
  if (req.body !== undefined) {
    if (Buffer.byteLength(JSON.stringify(req.body)) > maxBytes) throw Error();
    return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  }
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > maxBytes) throw Error();
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export function createHandler(
  key: string | undefined,
  geminiKey?: string,
  account?: AccountConfig,
) {
  const enabled = !!(
    account?.key.trim() &&
    /^https:\/\/[^/?#@]+\/?$/.test(account.url) &&
    (key || geminiKey)
  );
  return async function handle(req: IncomingMessage, res: ServerResponse) {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const send = (code: number, body: unknown) => {
      if (code === 429 || code === 504 || code === 503)
        console.warn("hosted_exercise", code);
      res.statusCode = code;
      res.end(JSON.stringify(body));
    };
    if (req.method === "GET")
      return send(200, {
        available: enabled && !!key,
        ...(enabled ? { requiresAccount: true } : {}),
        ...(enabled && geminiKey ? { gemini: true } : {}),
      });
    if (req.method !== "POST") return send(405, { error: "method" });
    if (!enabled || !account) return send(503, { error: "disabled" });
    if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] ?? ""))
      return send(415, { error: "json" });
    if (req.headers["sec-fetch-site"] === "cross-site")
      return send(403, { error: "origin" });
    let input;
    try {
      if (
        req.headers.origin &&
        new URL(req.headers.origin).host !== req.headers.host
      )
        return send(403, { error: "origin" });
      input = requestSchema.parse(await readRequest(req));
      if (containsPersonalData(input)) return send(400, { error: "privacy" });
      const blocks = splitSheet(input.text).blocks;
      if (
        blocks.length > MAX_QUESTIONS ||
        (input.retry && input.retry.block > blocks.length)
      )
        throw Error();
    } catch {
      return send(400, { error: "request" });
    }
    const gemini = input.provider === "gemini";
    const token = gemini ? geminiKey : key;
    if (!token) return send(503, { error: "disabled" });
    const stop = new AbortController();
    res.once("close", () => stop.abort());
    const ticket = await reserve(
      account,
      req.headers.authorization,
      gemini ? "gemini" : "groq",
      stop.signal,
    );
    if (typeof ticket === "string")
      return send(
        ticket === "signin" ? 401 : ticket === "disabled" ? 503 : 429,
        { error: ticket },
      );
    const timer = setTimeout(() => stop.abort(), 45000);
    // Finish the job before ending the serverless response. Otherwise an
    // immediate repair request can wait behind its own completed job.
    let status = 502;
    let body: unknown = { error: "provider" };
    function respond(code: number, value: unknown) {
      status = code;
      body = value;
    }
    try {
      const response = await fetch(gemini ? geminiEndpoint : groqEndpoint, {
        method: "POST",
        redirect: "error",
        signal: stop.signal,
        headers: {
          "content-type": "application/json",
          authorization: "Bearer " + token,
        },
        body: JSON.stringify(hostedRequest(input)),
      });
      if (response.status === 429) return respond(429, { error: "quota" });
      if (!response.ok)
        return respond(502, {
          error: response.status === 413 ? "size" : "provider",
        });
      const reader = response.body?.getReader();
      if (!reader) throw Error();
      const chunks: Uint8Array[] = [];
      let bytes = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > MAX_REPLY * 6 + 65536) {
          void reader.cancel().catch(() => {});
          return respond(422, { error: "size" });
        }
        chunks.push(value);
      }
      const choice = JSON.parse(Buffer.concat(chunks).toString("utf8"))
        .choices?.[0];
      if (choice?.finish_reason === "length")
        return respond(422, { error: "size" });
      const content = choice?.message?.content;
      if (typeof content !== "string" || content.length > MAX_REPLY)
        throw Error();
      const result = JSON.parse(content);
      if (!Array.isArray(result?.questions) || !result.questions.length)
        throw Error();
      respond(200, { questions: result.questions });
    } catch {
      if (!res.destroyed)
        respond(stop.signal.aborted ? 504 : 502, {
          error: stop.signal.aborted ? "timeout" : "provider",
        });
    } finally {
      clearTimeout(timer);
      await ticket();
      if (!res.destroyed) send(status, body);
    }
  };
}

export function accountConfig(
  env: Record<string, string | undefined>,
): AccountConfig | undefined {
  const url = env.VITE_SUPABASE_URL?.trim() ?? "";
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";
  return url || key ? { url, key } : undefined;
}
export default createHandler(
  process.env.GROQ_API_KEY?.trim(),
  undefined,
  accountConfig(process.env),
);
