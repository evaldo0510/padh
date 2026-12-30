import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Feather, Loader2, Mic, Send, Volume2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/hooks/useIsAdmin";

// Botão flutuante discreto do Doutor Poesia (pedido de Evaldo, 2026-12-18).
// Só aparece para admin. Um toque abre a conversa e já ativa a escuta;
// ele responde falando com voz natural e volta a ouvir sozinho.

interface Msg {
  role: "user" | "jarvis" | "system";
  text: string;
}

const JarvisFloatingButton: React.FC = () => {
  const { isAdmin } = useIsAdmin();
  const [released, setReleased] = useState(false);
  const [isOwnerEmail, setIsOwnerEmail] = useState(false);
  const [logged, setLogged] = useState(false);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const email = sessionData.session?.user.email?.toLowerCase();
      if (!email) return;
      if (!cancelled) setLogged(true);
      // Dono do Doutor Poesia: mesmo entrando pelo Google (outro id), o botão aparece.
      if (!cancelled) setIsOwnerEmail(email === "mentefelizterapias@gmail.com");
      const { data } = await supabase
        .from("jarvis_access")
        .select("active")
        .eq("email", email)
        .eq("active", true)
        .maybeSingle();
      if (!cancelled) setReleased(Boolean(data));
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const openRef = useRef(false);
  openRef.current = open;

  // Modo live (2026-12-18): fala frase a frase, começando pela primeira
  // sem esperar o texto inteiro; tocar no microfone interrompe e ouve.
  const speakTokenRef = useRef(0);
  const speak = useCallback(async (text: string) => {
    const token = ++speakTokenRef.current;
    const sentences = text
      .split(/(?<=[.!?…])\s+/)
      .map((part) => part.trim())
      .filter(Boolean);
    const queue = sentences.length ? sentences : [text];
    // Pré-busca a próxima frase enquanto a atual toca.
    let nextPromise: Promise<string | null> | null = null;
    const fetchAudio = async (sentence: string): Promise<string | null> => {
      try {
        const { data } = await supabase.functions.invoke<{
          audio_base64?: string;
          mime?: string;
        }>("jarvis-chat", { body: { action: "tts", text: sentence } });
        return data?.audio_base64
          ? `data:${data.mime ?? "audio/wav"};base64,${data.audio_base64}`
          : null;
      } catch {
        return null;
      }
    };
    for (let i = 0; i < queue.length; i++) {
      if (token !== speakTokenRef.current) return;
      const src = nextPromise ? await nextPromise : await fetchAudio(queue[i]);
      nextPromise = i + 1 < queue.length ? fetchAudio(queue[i + 1]) : null;
      if (!src || token !== speakTokenRef.current) continue;
      audioRef.current?.pause();
      const audio = new Audio(src);
      audioRef.current = audio;
      try {
        await audio.play();
      } catch {
        continue;
      }
      await new Promise<void>((resolve) => {
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.onpause = () => resolve();
      });
    }
  }, []);

  const listen = useCallback(() => {
    if (!openRef.current || busy) return;
    // Interromper falando: para a voz dele na hora e ouve você.
    speakTokenRef.current++;
    audioRef.current?.pause();
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: unknown })
        .webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          text: "Este aparelho não liberou o microfone para conversa ao vivo aqui. Escreva abaixo que eu respondo falando — ou abra no Chrome para conversar por voz.",
        },
      ]);
      return;
    }
    const recognition = new (SpeechRecognition as new () => {
      lang: string;
      interimResults: boolean;
      onresult:
        | ((event: {
            results: ArrayLike<ArrayLike<{ transcript: string }>>;
          }) => void)
        | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
      start: () => void;
      stop: () => void;
    })();
    recognition.lang = "pt-BR";
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      const ultimo = event.results[event.results.length - 1];
      const transcript = ultimo?.[0]?.transcript ?? "";
      const final = (ultimo as unknown as { isFinal?: boolean })?.isFinal;
      if (transcript.trim() && final !== false) {
        recognition.stop();
        void sendRef.current(transcript);
      }
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  }, [busy]);

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || busy) return;
      // Abrir e buscar dentro do próprio site por voz (2026-12-18).
      const lower = message.toLowerCase();
      const routes: Array<[RegExp, string, string]> = [
        [/livro[- ]curso|livro do padh/, "/livro-curso", "o Livro-Curso"],
        [/jornada/, "/jornada", "a Jornada"],
        [/ferramenta/, "/ferramentas", "as Ferramentas"],
        [/biblioteca/, "/biblioteca-exercicios", "a Biblioteca de Exercícios"],
        [/forma[cç][aã]o|curso/, "/formacao", "a Formação"],
        [/ci[eê]ncia/, "/ciencia-da-poesia", "a Ciência da Poesia"],
        [/diagn[oó]stico/, "/diagnosticos", "os Diagnósticos"],
        [/pris[aã]o interior/, "/prisao-interior", "o Prisão Interior"],
        [/planos|pre[cç]o/, "/planos", "os Planos"],
        [/explorar|v[ií]deo/, "/explorar", "o Explorar"],
        [/in[ií]cio|home|p[aá]gina principal/, "/", "o Início"],
        [/painel|dashboard|minha [aá]rea/, "/dashboard", "seu painel"],
      ];
      if (/^(jarvis,?\s*)?(abre|abrir|vai para|ir para|mostra|mostrar)\b/.test(lower)) {
        const hit = routes.find(([pattern]) => pattern.test(lower));
        if (hit) {
          setMessages((prev) => [
            ...prev,
            { role: "user", text: message },
            { role: "jarvis", text: `Abrindo ${hit[2]} para você, meu irmão.` },
          ]);
          setDraft("");
          navigate(hit[1]);
          void speak(`Abrindo ${hit[2]} para você, meu irmão.`);
          return;
        }
      }
      setBusy(true);
      setMessages((prev) => [...prev, { role: "user", text: message }]);
      setDraft("");
      try {
        const { data, error } = await supabase.functions.invoke<{
          reply?: string;
          error?: string;
          detail?: string;
        }>("jarvis-chat", {
          body: {
            command: "livre",
            message,
            history: messages.slice(-8).map((m) => ({
              role: m.role === "user" ? "user" : "assistant",
              content: m.text,
            })),
          },
        });
        let payload = data ?? null;
        if (error && !payload) {
          const context = (error as { context?: Response }).context;
          if (context) {
            try {
              payload = await context.clone().json();
            } catch {
              payload = null;
            }
          }
        }
        const reply =
          payload?.reply ??
          payload?.detail ??
          "Não consegui falar com o Doutor Poesia agora. Nada foi inventado — tente de novo.";
        setMessages((prev) => [...prev, { role: "jarvis", text: reply }]);
        setBusy(false);
        await speak(reply);
        if (openRef.current) listen();
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: "system", text: "Falha de conexão com o Doutor Poesia." },
        ]);
        setBusy(false);
      }
    },
    [busy, listen, navigate, speak, messages],
  );
  // Leitura em voz natural (pedido de Evaldo, 2026-12-18): lê o texto
  // selecionado ou o conteúdo principal da página, frase a frase.
  const readPage = useCallback(async () => {
    const selected = window.getSelection()?.toString().trim();
    const main =
      document.querySelector("main")?.innerText ??
      document.body.innerText;
    const text = (selected && selected.length > 20 ? selected : main)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 6000);
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { role: "jarvis", text: "Lendo para você em voz natural…" },
    ]);
    await speak(text);
  }, [speak]);

  const sendRef = useRef(send);
  sendRef.current = send;

  useEffect(() => {
    if (open && (isAdmin || released || isOwnerEmail)) {
      const greeting =
        messages.length === 0
          ? "E aí, meu irmão, como você está? Sou o Doutor Poesia. Me conta: o que você está sentindo hoje? Você quer viver o PADH, estudar a formação, ver a ciência por trás, ou tirar alguma dúvida?"
          : "Estou aqui, meu irmão. O que você está sentindo? Pode falar que eu estou ouvindo.";
      setMessages((prev) => [...prev, { role: "jarvis", text: greeting }]);
      void speak(greeting).then(() => {
        if (openRef.current) listen();
      });
    }
    if (!open) {
      recognitionRef.current?.stop();
      audioRef.current?.pause();
      setListening(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const canTalk = isAdmin || released || isOwnerEmail;
  if (!logged && !canTalk) return null;

  return (
    <>
      {open && (
        <div
          className="fixed bottom-40 right-4 z-[90] flex max-h-[70vh] w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl border border-primary/25 bg-background/95 shadow-2xl backdrop-blur"
          role="dialog"
          aria-label="Conversa com o Doutor Poesia"
        >
          <div className="flex items-center justify-between border-b border-primary/15 bg-primary/5 px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-bold">
              <img src="/imagens/doutor-poesia-personagem.webp" alt="Doutor Poesia" className="h-10 w-10 rounded-full object-cover object-top ring-2 ring-amber-400/60" /> Doutor Poesia
              {listening && (
                <span className="flex items-center gap-1 text-xs font-medium text-primary">
                  <Mic className="h-3 w-3 animate-pulse" /> ouvindo…
                </span>
              )}
              {busy && (
                <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <Loader2 className="h-3 w-3 animate-spin" /> pensando…
                </span>
              )}
            </p>
            <button
              type="button"
              aria-label="Fechar o Doutor Poesia"
              className="rounded-full p-1 text-muted-foreground hover:bg-primary/10"
              onClick={() => setOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={
                  msg.role === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl border border-primary/20 bg-primary/10 p-3"
                    : "mr-auto max-w-[85%] rounded-2xl border border-border bg-card p-3"
                }
              >
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
              </div>
            ))}
          </div>
          {canTalk && (
            <div className="flex flex-wrap gap-2 border-t border-primary/15 px-3 pt-3">
              {[
                "Quero viver o PADH",
                "Quero estudar a formação",
                "Quero ver a ciência",
                "Tenho uma dúvida",
              ].map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => void send(label)}
                  className="rounded-full border border-amber-400/50 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-400/20"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <form
            className="flex items-center gap-2 border-t border-primary/15 p-3"
            onSubmit={(event) => {
              event.preventDefault();
              void send(draft);
            }}
          >
            <button
              type="button"
              aria-label="Ouvir esta página em voz natural"
              title="Ouvir esta página"
              className="rounded-full border border-primary/25 p-2 text-primary hover:bg-primary/10"
              onClick={() => void readPage()}
            >
              <Volume2 className="h-4 w-4" />
            </button>
            {canTalk && (
            <>
            <button
              type="button"
              aria-label="Falar com o Doutor Poesia"
              aria-pressed={listening}
              className="rounded-full border border-primary/25 p-2 text-primary hover:bg-primary/10"
              onClick={listen}
            >
              <Mic className="h-4 w-4" />
            </button>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ou escreva aqui…"
              maxLength={4000}
              className="min-w-0 flex-1 rounded-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary/50"
            />
            </>
            )}
            {canTalk && (
            <button
              type="submit"
              aria-label="Enviar"
              disabled={busy || !draft.trim()}
              className="rounded-full bg-primary p-2 text-primary-foreground disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
            )}
            {!canTalk && (
              <p className="flex-1 text-xs text-muted-foreground">
                Toque no alto-falante para ouvir esta página. A conversa com o
                Doutor Poesia é liberada pelo Evaldo.
              </p>
            )}
          </form>
        </div>
      )}
      <button
        type="button"
        aria-label={open ? "Fechar o Doutor Poesia" : "Abrir o Doutor Poesia e conversar"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="fixed bottom-28 right-4 z-[90] flex items-center gap-2 rounded-full border border-amber-400/50 bg-[#170D2B]/95 py-2.5 pl-3 pr-4 text-amber-300 shadow-2xl backdrop-blur transition hover:scale-105"
      >
        <img src="/imagens/doutor-poesia-personagem.webp" alt="" className="h-9 w-9 rounded-full object-cover object-top ring-2 ring-amber-400/70" />
        <span className="text-sm font-bold tracking-wide">Doutor Poesia</span>
      </button>
    </>
  );
};

export default JarvisFloatingButton;
