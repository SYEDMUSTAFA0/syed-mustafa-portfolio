// AI provider configuration. Keys never leave the server.
// Supported providers:
//   Gemini  — GEMINI_API_KEY  (free tier via AI Studio; chat + embeddings)
//   OpenAI  — OPENAI_API_KEY  (chat + embeddings + Whisper STT + TTS)

export type AiProvider = "gemini" | "openai";

export function chatProvider(): AiProvider | null {
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.OPENAI_API_KEY) return "openai";
  return null;
}

export function embeddingProvider(): AiProvider | null {
  // Both providers support embeddings; prefer whichever key exists.
  return chatProvider();
}

export function sttProvider(): "openai" | "browser" | "none" {
  if (process.env.OPENAI_API_KEY) return "openai";
  return "browser"; // client falls back to Web Speech API
}

export function ttsProvider(): "openai" | "browser" | "none" {
  if (process.env.OPENAI_API_KEY) return "openai";
  return "browser"; // client falls back to speechSynthesis
}

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
export const GEMINI_EMBEDDING_MODEL =
  process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";
export const OPENAI_CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
export const OPENAI_EMBEDDING_MODEL =
  process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";
export const OPENAI_STT_MODEL = process.env.OPENAI_STT_MODEL || "whisper-1";
export const OPENAI_TTS_MODEL = process.env.OPENAI_TTS_MODEL || "tts-1";
export const OPENAI_TTS_VOICE = process.env.OPENAI_TTS_VOICE || "alloy";
