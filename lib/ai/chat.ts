import {
  chatProvider,
  GEMINI_MODEL,
  OPENAI_CHAT_MODEL,
  type AiProvider,
} from "./config";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  maxTokens?: number;
  json?: boolean; // request structured JSON output
}

function provider(): AiProvider {
  const p = chatProvider();
  if (!p) throw new Error("NO_AI_PROVIDER");
  return p;
}

async function geminiChat(messages: ChatMessage[], opts: ChatOptions): Promise<string> {
  const key = process.env.GEMINI_API_KEY!;
  const system = messages.find((m) => m.role === "system")?.content;
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const body: Record<string, unknown> = {
    contents,
    generationConfig: {
      temperature: opts.temperature ?? 0.7,
      maxOutputTokens: opts.maxTokens ?? 1024,
      ...(opts.json ? { responseMimeType: "application/json" } : {}),
    },
  };
  if (system) body.system_instruction = { parts: [{ text: system }] };

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).replaceAll(key, "[redacted]");
    throw new Error(`GEMINI_ERROR_${res.status}: ${detail.slice(0, 300)}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p.text ?? "")
    .join("");
  if (!text) throw new Error("GEMINI_EMPTY_RESPONSE");
  return text;
}

async function openaiChat(messages: ChatMessage[], opts: ChatOptions): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: OPENAI_CHAT_MODEL,
      messages,
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 1024,
      ...(opts.json ? { response_format: { type: "json_object" } } : {}),
    }),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).replaceAll(process.env.OPENAI_API_KEY ?? "\0", "[redacted]");
    throw new Error(`OPENAI_ERROR_${res.status}: ${detail.slice(0, 300)}`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("OPENAI_EMPTY_RESPONSE");
  return text;
}

export async function chat(messages: ChatMessage[], opts: ChatOptions = {}): Promise<string> {
  const p = provider();
  return p === "gemini" ? geminiChat(messages, opts) : openaiChat(messages, opts);
}

function extractJsonObject(raw: string): string | null {
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  const start = cleaned.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escape) { escape = false; continue; }
    if (ch === "\\" && inString) { escape = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return cleaned.slice(start, i + 1);
    }
  }
  return null;
}

function tryParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    // repair common LLM slips: trailing commas, single-quoted keys are left to fail
    const repaired = text.replace(/,\s*([}\]])/g, "$1");
    return JSON.parse(repaired);
  }
}

export async function chatJson<T>(messages: ChatMessage[], opts: ChatOptions = {}): Promise<T> {
  const raw = await chat(messages, { ...opts, json: true, temperature: opts.temperature ?? 0.2 });
  const candidate = extractJsonObject(raw);
  if (!candidate) throw new Error("JSON_PARSE_FAILED");
  try {
    return tryParse(candidate) as T;
  } catch {
    // one retry — models occasionally emit truncated JSON on flash-lite tiers
    const retry = await chat(messages, { ...opts, json: true, temperature: 0.1, maxTokens: (opts.maxTokens ?? 1024) * 2 });
    const c2 = extractJsonObject(retry);
    if (!c2) throw new Error("JSON_PARSE_FAILED");
    return tryParse(c2) as T;
  }
}
