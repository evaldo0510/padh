import React, { useState, useRef, useCallback, useEffect } from "react";
import { Volume2, Pause, Play, Square, Loader2 } from "lucide-react";
import { Button } from "./button";
import { supabase } from "@/integrations/supabase/client";

interface TextReaderProps {
  text: string;
  label?: string;
  className?: string;
}

// Leitura na voz natural do Doutor Poesia (servidor). Sem voz do aparelho:
// Evaldo proibiu voz robótica no PADH (2026-12-27).
const TextReader: React.FC<TextReaderProps> = ({ text, label = "Ouvir texto", className = "" }) => {
  const [state, setState] = useState<"idle" | "loading" | "playing" | "paused">("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tokenRef = useRef(0);

  const stop = useCallback(() => {
    tokenRef.current += 1;
    audioRef.current?.pause();
    audioRef.current = null;
    setState("idle");
  }, []);

  useEffect(() => stop, [stop]);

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

  const play = useCallback(async () => {
    if (state === "paused") {
      await audioRef.current?.play().catch(() => undefined);
      setState("playing");
      return;
    }
    if (state !== "idle") return;
    const clean = text.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 6000);
    const queue = (clean.match(/[^.!?…]+[.!?…]+/g) ?? [clean]).map((s) => s.trim()).filter(Boolean);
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
      setState("playing");
      try { await audio.play(); } catch { continue; }
      await new Promise<void>((resolve) => {
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.onpause = () => { if (token === tokenRef.current && !audio.ended) resolve(); };
      });
      // Pausado pelo usuário: espera retomar ou parar.
      while (token === tokenRef.current && audioRef.current === audio && audio.paused && !audio.ended) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }
    if (token === tokenRef.current) setState("idle");
  }, [text, state]);

  const pause = () => {
    audioRef.current?.pause();
    setState("paused");
  };

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      {state === "idle" && (
        <Button variant="ghost" size="sm" onClick={play} className="gap-2 text-primary hover:text-primary hover:bg-primary/10 text-xs" title={label} aria-label={label}>
          <Volume2 className="spiritual-icon" />
          <span className="hidden sm:inline">{label}</span>
        </Button>
      )}
      {state === "loading" && (
        <Button variant="ghost" size="sm" disabled className="gap-2 text-primary text-xs" aria-label="Preparando a voz do Doutor Poesia">
          <Loader2 className="spiritual-icon animate-spin" />
          <span className="hidden sm:inline">Jarvis…</span>
        </Button>
      )}
      {state === "playing" && (
        <Button variant="ghost" size="sm" onClick={pause} aria-label="Pausar leitura" className="gap-2 text-primary hover:text-primary hover:bg-primary/10 text-xs">
          <Pause className="spiritual-icon" />
          <span className="hidden sm:inline">Pausar</span>
        </Button>
      )}
      {state === "paused" && (
        <Button variant="ghost" size="sm" onClick={play} aria-label="Continuar leitura" className="gap-2 text-primary hover:text-primary hover:bg-primary/10 text-xs">
          <Play className="spiritual-icon" />
          <span className="hidden sm:inline">Continuar</span>
        </Button>
      )}
      {state !== "idle" && (
        <Button variant="ghost" size="sm" onClick={stop} aria-label="Parar leitura" className="gap-2 text-primary hover:text-primary hover:bg-primary/10 text-xs">
          <Square className="spiritual-icon" />
        </Button>
      )}
    </div>
  );
};

export default TextReader;
