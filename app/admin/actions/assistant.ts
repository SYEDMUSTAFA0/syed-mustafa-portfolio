"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { adminOrThrow, type ActionResult } from "./auth";
import { logActivity } from "@/lib/auth";
import { ingestKnowledge } from "@/lib/rag/ingest";
import { embedBatch } from "@/lib/ai/embed";
import { chunkText, hashContent } from "@/lib/rag/chunk";

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/");
}

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

// ================= KNOWLEDGE BASE =================

export async function reindexKnowledgeAction(): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const result = await ingestKnowledge();
    await logActivity(admin.id, "ai_reindex", "knowledge", "", `${result.chunks} chunks`);
    refresh();
    return {
      ok: result.errors.length === 0,
      message: `Indexed ${result.chunks} chunks from ${result.documents} documents${result.removed ? `, removed ${result.removed} stale` : ""}.`,
      error: result.errors.length ? result.errors.join("; ").slice(0, 500) : undefined,
    };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") return { ok: false, error: "Session expired." };
    if (e instanceof Error && e.message === "NO_AI_PROVIDER") {
      return { ok: false, error: "No AI provider configured. Add GEMINI_API_KEY or OPENAI_API_KEY to .env." };
    }
    return { ok: false, error: e instanceof Error ? e.message : "Reindex failed." };
  }
}

export async function saveKnowledgeAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const id = str(formData, "id");
    const title = str(formData, "title");
    const content = str(formData, "content");
    const category = str(formData, "category") || "general";
    if (!title || !content) return { ok: false, error: "Title and content are required." };

    const sourceId = id || `custom:${Date.now().toString(36)}`;
    const chunks = chunkText(content);
    if (!chunks.length) return { ok: false, error: "Content produced no indexable chunks." };

    const embeddings = await embedBatch(chunks.map((c) => `${title}\n${c.content}`));
    await prisma.$transaction(async (tx) => {
      await tx.knowledgeChunk.deleteMany({ where: { sourceType: "custom", sourceId } });
      await tx.knowledgeChunk.createMany({
        data: chunks.map((c, i) => ({
          sourceType: "custom",
          sourceId,
          category,
          title,
          content: c.content,
          embedding: embeddings[i],
          metadata: JSON.stringify({
            visibility: "public",
            kind: "custom",
            category,
            ...(i === 0 ? { fullContent: content.slice(0, 20000) } : {}),
          }),
          contentHash: hashContent(`custom|${sourceId}|${c.index}|${c.content}`),
        })),
      });
    });
    await logActivity(admin.id, id ? "update" : "create", "knowledge", sourceId, title);
    refresh();
    return { ok: true, message: `Knowledge document saved (${chunks.length} chunk${chunks.length === 1 ? "" : "s"} indexed).` };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") return { ok: false, error: "Session expired." };
    return { ok: false, error: e instanceof Error ? e.message : "Save failed." };
  }
}

export async function deleteKnowledgeAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const sourceId = str(formData, "sourceId") || str(formData, "id");
  const chunkId = str(formData, "chunkId");
  if (sourceId) {
    await prisma.knowledgeChunk.deleteMany({ where: { sourceType: "custom", sourceId } });
    await logActivity(admin.id, "delete", "knowledge", sourceId);
  } else if (chunkId) {
    await prisma.knowledgeChunk.delete({ where: { id: chunkId } });
    await logActivity(admin.id, "delete", "knowledge", chunkId);
  }
  refresh();
}

export async function setKnowledgeStatusAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const chunkId = str(formData, "chunkId");
  const status = str(formData, "status") === "DISABLED" ? "DISABLED" : "ACTIVE";
  await prisma.knowledgeChunk.update({ where: { id: chunkId }, data: { status } });
  await logActivity(admin.id, `knowledge_${status.toLowerCase()}`, "knowledge", chunkId);
  refresh();
}

// ================= LEADS =================

const LEAD_STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "WON", "LOST", "ARCHIVED"];

export async function updateLeadStatusAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  const status = str(formData, "status");
  if (!LEAD_STATUSES.includes(status)) return;
  await prisma.assistantLead.update({ where: { id }, data: { status } });
  await logActivity(admin.id, `lead_${status.toLowerCase()}`, "lead", id);
  refresh();
}

export async function updateLeadNotesAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const id = str(formData, "id");
    const notes = str(formData, "notes").slice(0, 4000);
    await prisma.assistantLead.update({ where: { id }, data: { notes } });
    await logActivity(admin.id, "lead_note", "lead", id);
    refresh();
    return { ok: true, message: "Notes saved." };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") return { ok: false, error: "Session expired." };
    return { ok: false, error: "Failed to save notes." };
  }
}

export async function deleteLeadAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  await prisma.assistantLead.delete({ where: { id } });
  await logActivity(admin.id, "delete", "lead", id);
  refresh();
  redirect("/admin/assistant/leads");
}

// ================= CONVERSATIONS =================

export async function deleteConversationAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  await prisma.assistantConversation.delete({ where: { id } });
  await logActivity(admin.id, "delete", "conversation", id);
  refresh();
}

// ================= ASSISTANT CONFIG =================

export async function saveAssistantSettingsAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const allowed = new Set([
      "assistant_enabled",
      "assistant_name",
      "assistant_tagline",
      "assistant_welcome",
      "assistant_personality",
      "assistant_voice",
    ]);
    for (const [key, value] of formData.entries()) {
      if (!allowed.has(key)) continue;
      if (key === "assistant_enabled" || key === "assistant_voice") continue; // presence-based, below
      const v = String(value).trim().slice(0, 4000);
      await prisma.setting.upsert({ where: { key }, update: { value: v }, create: { key, value: v } });
    }
    // Checkboxes: presence in the submitted form means "on".
    for (const key of ["assistant_enabled", "assistant_voice"] as const) {
      const on = formData.has(key) ? "true" : "false";
      await prisma.setting.upsert({ where: { key }, update: { value: on }, create: { key, value: on } });
    }
    await logActivity(admin.id, "update", "assistant_settings");
    refresh();
    return { ok: true, message: "Assistant settings saved." };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") return { ok: false, error: "Session expired." };
    return { ok: false, error: "Failed to save settings." };
  }
}
