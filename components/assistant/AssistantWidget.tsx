"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bot,
  ChevronDown,
  ChevronUp,
  Loader2,
  Mic,
  MicOff,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AssistantVisualizer, type AssistantVisualState } from "./AssistantVisualizer";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: { title: string; sourceType: string }[];
}

interface AssistantConfig {
  enabled: boolean;
  name: string;
  tagline: string;
  welcome: string;
  voiceEnabled: boolean;
  stt: "openai" | "browser" | "none";
  tts: "openai" | "browser" | "none";
}

type SttMode = "server" | "webspeech" | "none";

const STATE_LABEL: Record<AssistantVisualState, string> = {
  idle: "Online",
  activating: "Activating",
  listening: "Listening",
  processing: "Processing",
  retrieving: "Retrieving knowledge",
  speaking: "Speaking",
  collecting: "Collecting requirements",
  submitting: "Submitting enquiry",
  completed: "Enquiry submitted",
  error: "Unavailable",
};

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("mustafa-ai-session") || localStorage.getItem("jarvis-session");
  if (!id) {
    id = crypto.randomUUID();
  }
  localStorage.setItem("mustafa-ai-session", id);
  localStorage.removeItem("jarvis-session");
  return id;
}

export function AssistantWidget() {
  const [config, setConfig] = useState<AssistantConfig | null>(null);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [visualState, setVisualState] = useState<AssistantVisualState>("idle");
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sttMode, setSttMode] = useState<SttMode>("none");

  const sessionId = useRef("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<{ stop: () => void; abort?: () => void } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const serverSttFailed = useRef(false);

  // ---- load config ----
  useEffect(() => {
    sessionId.current = getSessionId();
    fetch("/api/assistant/chat")
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg: AssistantConfig | null) => {
        if (cfg?.enabled) {
          setConfig(cfg);
          setSttMode(cfg.stt === "openai" ? "server" : cfg.stt === "browser" ? "webspeech" : "none");
          setVoiceReplies(cfg.voiceEnabled);
        }
      })
      .catch(() => {});
  }, []);

  // ---- auto scroll ----
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, interim]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const pushMessage = useCallback((msg: ChatMessage) => {
    setMessages((prev) => [...prev.slice(-60), msg]);
  }, []);

  // ---- TTS ----
  const stopSpeaking = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setVisualState((s) => (s === "speaking" ? "idle" : s));
  }, []);

  const speak = useCallback(
    async (text: string) => {
      if (!voiceReplies || !config?.voiceEnabled) return;
      stopSpeaking();
      const clean = text.replace(/[*_`#>\[\]()]/g, "").slice(0, 1200);
      setVisualState("speaking");
      try {
        if (config.tts === "openai") {
          const res = await fetch("/api/assistant/speak", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: clean }),
          });
          if (res.ok) {
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const audio = new Audio(url);
            audioRef.current = audio;
            audio.onended = () => {
              URL.revokeObjectURL(url);
              setVisualState("idle");
            };
            audio.onerror = () => setVisualState("idle");
            await audio.play();
            return;
          }
        }
        // Browser fallback
        if ("speechSynthesis" in window) {
          const utter = new SpeechSynthesisUtterance(clean);
          utter.rate = 1.02;
          utter.pitch = 0.95;
          const voices = window.speechSynthesis.getVoices();
          const preferred =
            voices.find((v) => /en[-_]US/i.test(v.lang) && /male|david|daniel|google us english/i.test(v.name)) ||
            voices.find((v) => /en[-_]US/i.test(v.lang)) ||
            voices[0];
          if (preferred) utter.voice = preferred;
          utter.onend = () => setVisualState("idle");
          utter.onerror = () => setVisualState("idle");
          window.speechSynthesis.speak(utter);
          return;
        }
        setVisualState("idle");
      } catch {
        setVisualState("idle");
      }
    },
    [config, voiceReplies, stopSpeaking]
  );

  // ---- send message ----
  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busy || !sessionId.current) return;
      setBusy(true);
      setError(null);
      setInput("");
      setVisualState("processing");
      pushMessage({ role: "user", content: text });
      try {
        const res = await fetch("/api/assistant/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: sessionId.current, message: text, channel: "text" }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Assistant error");
        pushMessage({ role: "assistant", content: data.reply, sources: data.sources });
        if (data.leadStatus === "confirm") setVisualState("collecting");
        else setVisualState("idle");
        speak(data.reply);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Something went wrong.";
        setError(msg);
        setVisualState("error");
        pushMessage({
          role: "assistant",
          content: "I hit a snag reaching my systems. Please try again, or use the contact form — your message will still get through.",
        });
      } finally {
        setBusy(false);
      }
    },
    [busy, pushMessage, speak]
  );

  // ---- microphone teardown ----
  const teardownMic = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    mediaRecorderRef.current = null;
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;
    setAnalyser(null);
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    setListening(false);
    setInterim("");
  }, []);

  // ---- server-side STT (Whisper) ----
  const startServerStt = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaStreamRef.current = stream;
    try {
      audioCtxRef.current = new AudioContext();
      const src = audioCtxRef.current.createMediaStreamSource(stream);
      const an = audioCtxRef.current.createAnalyser();
      an.fftSize = 128;
      src.connect(an);
      setAnalyser(an);
    } catch {
      /* analyser is cosmetic */
    }
    const rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = async () => {
      teardownMic();
      const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
      setVisualState("processing");
      try {
        const form = new FormData();
        form.append("audio", blob, "speech.webm");
        const res = await fetch("/api/assistant/transcribe", { method: "POST", body: form });
        if (!res.ok) {
          // 501 = not configured; other errors = provider failure. Either way,
          // permanently fall back to browser speech recognition for this session.
          serverSttFailed.current = true;
          setSttMode("webspeech");
          if (res.status !== 501) {
            setError("Voice transcription is unavailable — switched to browser speech.");
          }
          return;
        }
        const data = await res.json();
        const text = typeof data?.text === "string" ? data.text.trim() : "";
        if (text) {
          send(text);
        } else {
          setVisualState("idle");
        }
      } catch {
        setVisualState("idle");
      }
    };
    mediaRecorderRef.current = rec;
    rec.start();
    setListening(true);
    setVisualState("listening");
  }, [send, teardownMic]);

  // ---- browser Web Speech STT ----
  const startWebSpeech = useCallback(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setSttMode("none");
      setError("Voice input isn't supported in this browser. Text chat still works.");
      return;
    }
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e: SpeechRecognitionEventLike) => {
      let interimText = "";
      let finalText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interimText += r[0].transcript;
      }
      setInterim(interimText);
      if (finalText.trim()) {
        teardownMic();
        send(finalText.trim());
      }
    };
    rec.onerror = () => {
      teardownMic();
      setError("I couldn't hear you — check microphone permission and try again.");
      setVisualState("error");
      setTimeout(() => setVisualState("idle"), 2500);
    };
    rec.onend = () => {
      // if nothing final arrived, just reset
      setListening(false);
      setInterim("");
      setVisualState((s) => (s === "listening" ? "idle" : s));
    };
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
    setVisualState("listening");
  }, [send, teardownMic]);

  const toggleMic = useCallback(async () => {
    if (listening) {
      // stop current capture — MediaRecorder.onstop / recognition.onend handles the rest
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      } else {
        recognitionRef.current?.stop();
      }
      return;
    }
    setError(null);
    stopSpeaking(); // barge-in: talking over the assistant interrupts it
    setVisualState("activating");
    try {
      if (sttMode === "server" && !serverSttFailed.current) {
        await startServerStt();
      } else {
        startWebSpeech();
      }
    } catch {
      serverSttFailed.current = true;
      setSttMode("webspeech");
      try {
        startWebSpeech();
      } catch {
        setError("Microphone access was denied. You can still type your message.");
        setVisualState("error");
        setTimeout(() => setVisualState("idle"), 2500);
      }
    }
  }, [listening, sttMode, startServerStt, startWebSpeech, stopSpeaking]);

  // cleanup on unmount
  useEffect(() => teardownMic, [teardownMic]);

  const setPanelOpen = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (!next) {
        stopSpeaking();
        teardownMic();
      }
    },
    [stopSpeaking, teardownMic]
  );

  if (!config) return null;

  const stateLabel = STATE_LABEL[visualState];
  const canVoice = sttMode !== "none" || config.tts !== "none";

  return (
    <>
      {/* Launcher */}
      <div className="fixed bottom-5 right-5 z-[90] flex flex-col items-end gap-3">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.95 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "fixed bottom-24 right-4 flex flex-col overflow-hidden rounded-2xl border border-line bg-coal/95 shadow-[0_0_60px_-10px_rgba(129,140,248,0.35)] backdrop-blur-xl sm:right-5",
                expanded
                  ? "h-[min(640px,calc(100dvh-140px))] w-[min(420px,calc(100vw-32px))]"
                  : "h-[min(480px,calc(100dvh-140px))] w-[min(360px,calc(100vw-32px))]"
              )}
            >
              {/* Header */}
              <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                <AssistantVisualizer state={visualState} size={40} analyser={analyser} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-semibold text-mist">
                    {config.name}
                  </p>
                  <p
                    className={cn(
                      "truncate text-[11px]",
                      visualState === "error" ? "text-red-300" : "text-fog/70"
                    )}
                  >
                    {stateLabel}
                    {listening && interim ? ` — “${interim}”` : ""}
                  </p>
                </div>
                <button
                  onClick={() => setVoiceReplies((v) => !v)}
                  title={voiceReplies ? "Mute voice replies" : "Enable voice replies"}
                  className={cn(
                    "rounded-lg p-2 transition-colors",
                    voiceReplies ? "text-iris hover:bg-panel" : "text-fog/50 hover:bg-panel hover:text-mist"
                  )}
                >
                  {voiceReplies ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
                <button
                  onClick={() => setExpanded((e) => !e)}
                  title={expanded ? "Compact view" : "Expand view"}
                  className="hidden rounded-lg p-2 text-fog/70 transition-colors hover:bg-panel hover:text-mist sm:block"
                >
                  {expanded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                </button>
                <button
                  onClick={() => setPanelOpen(false)}
                  title="Close assistant"
                  className="rounded-lg p-2 text-fog/70 transition-colors hover:bg-panel hover:text-mist"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Identity strip */}
              <div className="flex items-center gap-2 border-b border-line/60 bg-panel/40 px-4 py-2">
                <ShieldCheck size={12} className="shrink-0 text-iris/70" />
                <p className="truncate text-[10px] text-fog/60">
                  Mustafa AI · Syed Mustafa&apos;s virtual assistant · Voice & chat are processed to help you ·{" "}
                  <a href="#contact" onClick={() => setPanelOpen(false)} className="text-electric hover:underline">
                    Contact form
                  </a>{" "}
                  always available
                </p>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {messages.length === 0 && (
                  <div className="flex flex-col items-center gap-3 py-8 text-center">
                    <AssistantVisualizer state={visualState} size={72} analyser={analyser} />
                    <p className="max-w-[280px] text-sm leading-relaxed text-fog">
                      {config.welcome}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      {["Who is Syed Mustafa?", "Show me his projects", "I want to discuss a project"].map((q) => (
                        <button
                          key={q}
                          onClick={() => send(q)}
                          className="rounded-full border border-line bg-panel/60 px-3 py-1.5 text-xs text-fog transition-colors hover:border-iris hover:text-mist"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((m, i) => (
                  <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                        m.role === "user"
                          ? "bg-iris/20 text-mist"
                          : "border border-line/70 bg-panel/60 text-fog"
                      )}
                    >
                      <p className="whitespace-pre-wrap">{m.content}</p>
                      {m.sources && m.sources.length > 0 && (
                        <p className="mt-1.5 text-[10px] uppercase tracking-wider text-fog/40">
                          Sources: {m.sources.map((s) => s.title).join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                {busy && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-2 rounded-2xl border border-line/70 bg-panel/60 px-3.5 py-2.5 text-sm text-fog">
                      <Loader2 size={14} className="animate-spin text-iris" />
                      {visualState === "processing" ? "Thinking…" : stateLabel}
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {error && (
                <div className="mx-4 mb-2 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  <AlertTriangle size={13} className="shrink-0" />
                  {error}
                </div>
              )}

              {/* Input */}
              <div className="border-t border-line p-3">
                <div className="flex items-center gap-2">
                  {canVoice && (
                    <button
                      onClick={toggleMic}
                      disabled={busy}
                      title={listening ? "Stop listening" : "Speak to the assistant"}
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all",
                        listening
                          ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-300 shadow-[0_0_16px_-2px_rgba(52,211,153,0.5)]"
                          : "border-line bg-panel/60 text-fog hover:border-electric hover:text-mist"
                      )}
                    >
                      {listening ? <Square size={15} /> : <Mic size={16} />}
                    </button>
                  )}
                  {visualState === "speaking" ? (
                    <button
                      onClick={stopSpeaking}
                      title="Stop speaking"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-300"
                    >
                      <Square size={15} />
                    </button>
                  ) : null}
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send(input)}
                    placeholder={listening ? "Listening…" : "Ask about projects, skills, or your idea…"}
                    className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-panel/60 px-3.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none"
                  />
                  <button
                    onClick={() => send(input)}
                    disabled={busy || !input.trim()}
                    title="Send"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-electric to-iris text-white transition-opacity disabled:opacity-40"
                  >
                    <Send size={15} />
                  </button>
                </div>
                {listening && (
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-300/80">
                    <MicOff size={11} className="rotate-180" />
                    Microphone active — tap the square to stop and send
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating core button */}
        <motion.button
          onClick={() => setPanelOpen(!open)}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          aria-label={open ? "Close AI assistant" : "Open AI assistant"}
          className="group relative flex h-16 w-16 items-center justify-center rounded-full border border-iris/40 bg-coal/90 shadow-[0_0_30px_-5px_rgba(129,140,248,0.45)] backdrop-blur-xl transition-colors hover:border-electric"
        >
          <span
            className={cn(
              "absolute inset-0 rounded-full border border-iris/30 transition-opacity",
              !open && "animate-ping"
            )}
            style={{ animationDuration: "2.4s", opacity: open ? 0 : undefined }}
          />
          {open ? (
            <X size={20} className="text-mist" />
          ) : (
            <Bot size={22} className="text-iris transition-colors group-hover:text-electric" />
          )}
          {!open && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[8px] font-bold text-coal">
                AI
              </span>
            </span>
          )}
        </motion.button>
      </div>
    </>
  );
}

// Minimal structural types for the Web Speech API (not in all TS DOM libs).
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}
