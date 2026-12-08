import {
  embeddingProvider,
  GEMINI_EMBEDDING_MODEL,
  OPENAI_EMBEDDING_MODEL,
} from "./config";

const GEMINI_EMBED_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";

export async function embed(text: string): Promise<number[]> {
  const p = embeddingProvider();
  if (!p) throw new Error("NO_AI_PROVIDER");
  return p === "gemini" ? geminiEmbed(text) : openaiEmbed(text);
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  // Sequential per-item calls keep this simple and provider-agnostic.
  // Batch endpoint can be added later if indexing volume grows.
  const out: number[][] = [];
  for (const t of texts) out.push(await embed(t));
  return out;
}

async function geminiEmbed(text: string): Promise<number[]> {
  const key = process.env.GEMINI_API_KEY!;
  const res = await fetch(`${GEMINI_EMBED_URL}/${GEMINI_EMBEDDING_MODEL}:embedContent?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: `models/${GEMINI_EMBEDDING_MODEL}`,
      content: { parts: [{ text }] },
    }),
  });
  if (!res.ok) throw new Error(`GEMINI_EMBED_ERROR_${res.status}`);
  const data = await res.json();
  const values = data?.embedding?.values;
  if (!Array.isArray(values) || !values.length) throw new Error("GEMINI_EMBED_EMPTY");
  return values.map(Number);
}

async function openaiEmbed(text: string): Promise<number[]> {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({ model: OPENAI_EMBEDDING_MODEL, input: text.slice(0, 8000) }),
  });
  if (!res.ok) throw new Error(`OPENAI_EMBED_ERROR_${res.status}`);
  const data = await res.json();
  const values = data?.data?.[0]?.embedding;
  if (!Array.isArray(values) || !values.length) throw new Error("OPENAI_EMBED_EMPTY");
  return values.map(Number);
}
