// Text chunking utilities for the knowledge pipeline.

export interface Chunk {
  index: number;
  content: string;
}

const MAX_CHARS = 1100;
const OVERLAP = 160;

export function chunkText(text: string): Chunk[] {
  const clean = text.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
  if (!clean) return [];
  if (clean.length <= MAX_CHARS) return [{ index: 0, content: clean }];

  const sentences = clean.match(/[^.!?\n]+[.!?\n]*|\n+/g) ?? [clean];
  const chunks: Chunk[] = [];
  let current = "";

  const push = () => {
    const trimmed = current.trim();
    if (trimmed) chunks.push({ index: chunks.length, content: trimmed });
    // overlap: keep tail of previous chunk
    current = trimmed.length > OVERLAP ? trimmed.slice(-OVERLAP) : "";
    if (current && !current.endsWith(" ")) current += " ";
  };

  for (const s of sentences) {
    if ((current + s).length > MAX_CHARS && current.trim()) {
      push();
    }
    current += s;
    if (current.length > MAX_CHARS * 1.5) {
      // very long unbroken segment — hard split
      while (current.length > MAX_CHARS) {
        const cut = current.lastIndexOf(" ", MAX_CHARS);
        const at = cut > MAX_CHARS * 0.6 ? cut : MAX_CHARS;
        chunks.push({ index: chunks.length, content: current.slice(0, at).trim() });
        current = current.slice(at).trim();
      }
    }
  }
  push();
  return chunks.filter((c) => c.content.length > 0);
}

export function hashContent(input: string): string {
  // FNV-1a 32-bit — cheap, deterministic, good enough for change detection.
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}
