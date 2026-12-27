import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Volume2, Square, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

// Botão Ouvir em todo o PADH: quem lê é o Jarvis, com a mesma voz natural
// do servidor. Sem voz do aparelho (robótica) — Evaldo, 2026-12-27.
export default function ListenButton() {
  const [state, setState] = useState<"idle" | "loading" | "speaking">("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tokenRef = useRef(0);
  const location = useLocation();

  const stop = () => {
    tokenRef.current += 1;
    audioRef.current?.pause();
    audioRef.current = null;
    setState("idle");
  };

  useEffect(() => stop, [location.pathname]);

  const fetchAudio = async (sentence: string): Promise<string | null> => {
    try {
      const { data } = await supabase.functions.invoke<{ audio_base64?: string; mime?: string }>(
        "jarvis-chat",
        { body: { action: "tts", text: sentence } },
      );
      return data?.audio_base64 ? `data:${data.mime ?? "audio/wav"};base64,${data.audio_base64}` : null;
    } catch {
      return null;
    }
  };

  const listen = async () => {
    if (state !== "idle") return stop();
    const selected = window.getSelection()?.toString().trim() ?? "";
    const main = document.querySelector("main")?.innerText ?? document.body.innerText;
    const text = (selected.length > 20 ? selected : main).replace(/\s+/g, " ").slice(0, 6000);
    const queue = (text.match(/[^.!?…]+[.!?…]+/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
    const token = ++tokenRef.current;
    setState("loading");
    let next: Promise<string | null> | null = null;
    for (let i = 0; i < queue.length; i++) {
      if (token !== tokenRef.current) return;
      const src = next ? await next : await fetchAudio(queue[i]);
      next = i + 1 < queue.length ? fetchAudio(queue[i + 1]) : null;
      if (!src || token !== tokenRef.current) continue;
      const audio = new Audio(src);
      audioRef.current = audio;
      setState("speaking");
      try { await audio.play(); } catch { continue; }
      await new Promise<void>((resolve) => {
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.onpause = () => resolve();
      });
    }
    if (token === tokenRef.current) setState("idle");
  };

  return (
    <button
      type="button"
      onClick={listen}
      aria-label={state === "idle" ? "Ouvir esta página na voz do Jarvis" : "Parar a leitura"}
      className="fixed bottom-28 left-4 z-[90] flex items-center gap-2 rounded-full border border-primary/40 bg-background/90 px-4 py-2 text-sm font-medium text-foreground shadow-lg backdrop-blur transition hover:bg-background"
    >
      {state === "loading" ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : state === "speaking" ? <Square className="h-4 w-4 text-primary" /> : <Volume2 className="h-4 w-4 text-primary" />}
      {state === "loading" ? "Jarvis…" : state === "speaking" ? "Parar" : "Ouvir"}
    </button>
  );
}
