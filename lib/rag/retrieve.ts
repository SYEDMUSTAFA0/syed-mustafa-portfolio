import { prisma } from "@/lib/prisma";
import { embed } from "@/lib/ai/embed";
import { chatProvider } from "@/lib/ai/config";

export interface RetrievedChunk {
  id: string;
  sourceType: string;
  sourceId: string;
  category: string;
  title: string;
  content: string;
  metadata: Record<string, unknown>;
  score: number;
}

function cosine(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

// Retrieves the most relevant ACTIVE knowledge chunks for a query.
// Only public/ACTIVE content is ever returned — private admin data is never indexed.
export async function retrieve(query: string, topK = 6): Promise<RetrievedChunk[]> {
  if (!chatProvider()) return [];
  const queryVec = await embed(query);

  const rows = await prisma.knowledgeChunk.findMany({
    where: { status: "ACTIVE" },
    select: {
      id: true,
      sourceType: true,
      sourceId: true,
      category: true,
      title: true,
      content: true,
      metadata: true,
      embedding: true,
    },
  });

  const scored = rows
    .map((r) => ({
      id: r.id,
      sourceType: r.sourceType,
      sourceId: r.sourceId,
      category: r.category,
      title: r.title,
      content: r.content,
      metadata: safeJson(r.metadata),
      score: cosine(queryVec, r.embedding.map(Number)),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  // Drop clearly irrelevant chunks.
  return scored.filter((c) => c.score > 0.25);
}

function safeJson(raw: string): Record<string, unknown> {
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
