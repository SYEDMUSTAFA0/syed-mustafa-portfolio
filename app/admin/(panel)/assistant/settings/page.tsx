import { getSettings } from "@/lib/data";
import { PageHeader, Card } from "@/components/admin/ui";
import { ActionForm } from "@/components/admin/client";
import { saveAssistantSettingsAction } from "@/app/admin/actions/assistant";
import { chatProvider, sttProvider, ttsProvider } from "@/lib/ai/config";

export const dynamic = "force-dynamic";

export default async function AssistantSettingsPage() {
  const [s, provider] = await Promise.all([getSettings(), Promise.resolve(chatProvider())]);

  const inputCls =
    "w-full rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none";
  const labelCls = "mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70";

  return (
    <div>
      <PageHeader
        title="Assistant configuration"
        description="Identity, personality, welcome message and voice behaviour for the public-facing assistant. Provider API keys are server-side env vars — never stored here."
      />

      <div className="grid max-w-3xl gap-6">
        <Card>
          <h2 className="mb-4 font-display text-lg font-semibold">Status</h2>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-fog/60">AI provider</dt>
              <dd className="mt-0.5 text-mist">{provider ?? "Not configured"}</dd>
            </div>
            <div>
              <dt className="text-fog/60">Speech-to-text</dt>
              <dd className="mt-0.5 text-mist">{sttProvider()}</dd>
            </div>
            <div>
              <dt className="text-fog/60">Text-to-speech</dt>
              <dd className="mt-0.5 text-mist">{ttsProvider()}</dd>
            </div>
            <div>
              <dt className="text-fog/60">Assistant enabled</dt>
              <dd className="mt-0.5 text-mist">{s.assistant_enabled === "false" ? "Disabled" : provider ? "Enabled" : "No provider"}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-fog/60">
            Configure keys via environment variables: <code className="rounded bg-panel px-1 py-0.5">GEMINI_API_KEY</code>,{" "}
            <code className="rounded bg-panel px-1 py-0.5">OPENAI_API_KEY</code> (optional: Gemini for chat/embeddings is free via AI Studio).
          </p>
        </Card>

        <Card>
          <ActionForm action={saveAssistantSettingsAction}>
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex items-center gap-3 rounded-xl border border-line bg-panel/40 px-4 py-3">
                  <input type="checkbox" name="assistant_enabled" value="true" defaultChecked={s.assistant_enabled !== "false"} className="h-4 w-4 accent-electric" />
                  <span>
                    <span className={labelCls + " mb-0"}>Assistant enabled</span>
                    <span className="block text-xs text-fog/60">Show the floating assistant on the public site.</span>
                  </span>
                </label>
                <label className="flex items-center gap-3 rounded-xl border border-line bg-panel/40 px-4 py-3">
                  <input type="checkbox" name="assistant_voice" value="true" defaultChecked={s.assistant_voice !== "false"} className="h-4 w-4 accent-electric" />
                  <span>
                    <span className={labelCls + " mb-0"}>Voice replies enabled</span>
                    <span className="block text-xs text-fog/60">Allow spoken responses (browser speech fallback always available).</span>
                  </span>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Assistant name</label>
                  <input name="assistant_name" defaultValue={s.assistant_name || "Mustafa AI"} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Tagline / expansion</label>
                  <input name="assistant_tagline" defaultValue={s.assistant_tagline || ""} placeholder="Discover Mustafa's work. Explore possibilities. Discuss your next project." className={inputCls} />
                </div>
              </div>

              <div>
                <label className={labelCls}>Welcome message</label>
                <textarea name="assistant_welcome" rows={3} defaultValue={s.assistant_welcome || ""} placeholder="Greeting shown when a visitor opens the assistant…" className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Personality instructions</label>
                <textarea name="assistant_personality" rows={4} defaultValue={s.assistant_personality || ""} placeholder="Optional extra style guidance injected into the system prompt…" className={inputCls} />
                <p className="mt-1.5 text-xs text-fog/50">Keep it about tone and style — never put secrets or private data here.</p>
              </div>
            </div>
          </ActionForm>
        </Card>
      </div>
    </div>
  );
}
