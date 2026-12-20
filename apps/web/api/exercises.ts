/// <reference types="node" />

import type { IncomingMessage, ServerResponse } from "node:http";
import {
  requestSchema,
  splitSheet,
  MAX_REPLY,
  MAX_QUESTIONS,
  messages,
  responseFormat,
} from "../assistant/contract.js";

const endpoint = "https://api.groq.com/openai/v1/chat/completions";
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

// A warm instance has a small burst limit. The provider account's own
// free quota is the hard ceiling across instances.
export function createHandler(key: string | undefined) {
  const starts: number[] = [];
  return async function handle(req: IncomingMessage, res: ServerResponse) {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const send = (code: number, body: unknown) => {
      res.statusCode = code;
      res.end(JSON.stringify(body));
    };
    if (req.method === "GET") return send(200, { available: !!key });
    if (req.method !== "POST") return send(405, { error: "method" });
    if (!key) return send(503, { error: "disabled" });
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
      const blocks = splitSheet(input.text).blocks;
      if (
        blocks.length > MAX_QUESTIONS ||
        (input.retry && input.retry.block > blocks.length)
      )
        throw Error();
    } catch {
      return send(400, { error: "request" });
    }
    const now = Date.now();
    while (starts.length && starts[0]! <= now - 60000) starts.shift();
    if (starts.length >= 6) return send(429, { error: "quota" });
    starts.push(now);
    const stop = new AbortController();
    res.once("close", () => stop.abort());
    const timer = setTimeout(() => stop.abort(), 45000);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        redirect: "error",
        signal: stop.signal,
        headers: {
          "content-type": "application/json",
          authorization: "Bearer " + key,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          temperature: 0.15,
          reasoning_effort: "low",
          max_completion_tokens: 4300,
          messages: messages(input),
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "algo_exercises",
              strict: true,
              schema: responseFormat(input),
            },
          },
        }),
      });
      if (response.status === 429) return send(429, { error: "quota" });
      if (!response.ok)
        return send(502, {
          error: response.status === 413 ? "size" : "provider",
        });
      const choice = (await response.json()).choices?.[0];
      if (choice?.finish_reason === "length")
        return send(422, { error: "size" });
      const content = choice?.message?.content;
      if (typeof content !== "string" || content.length > MAX_REPLY)
        throw Error();
      const result = JSON.parse(content);
      if (!Array.isArray(result?.questions) || !result.questions.length)
        throw Error();
      send(200, { questions: result.questions });
    } catch {
      if (!res.destroyed)
        send(stop.signal.aborted ? 504 : 502, {
          error: stop.signal.aborted ? "timeout" : "provider",
        });
    } finally {
      clearTimeout(timer);
    }
  };
}

export default createHandler(process.env.GROQ_API_KEY?.trim());
