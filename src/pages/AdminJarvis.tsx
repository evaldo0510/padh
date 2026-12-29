import React, { useRef, useState } from "react";
import PageLayout from "@/components/layout/PageLayout";
import { supabase } from "@/integrations/supabase/client";
import JarvisAccessManager from "@/components/jarvis/JarvisAccessManager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Bot,
  Feather,
  Loader2,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  TriangleAlert,
  Volume2,
  VolumeX,
} from "lucide-react";

// Jarvis do PADH — Fase 1 (fechado: só Evaldo, allowlist/admin).
// Protótipo: a conversa chama a Edge Function `jarvis-chat`, que verifica
// admin no servidor. Enquanto o modelo não estiver configurado no servidor,
// a função responde "not_configured" e esta página mostra esse estado com
// clareza — nunca finge resposta de IA.

type JarvisCommand =
  | "livre"
  | "pilula"
  | "coluna_pch_news"
  | "ferramenta"
  | "exercicio_pch"
  | "pendencias"
  | "vender";

interface QuickCommand {
  command: JarvisCommand;
  label: string;
  prompt: string;
}

const QUICK_COMMANDS: QuickCommand[] = [
  {
    command: "pilula",
    label: "Pílula de hoje",
    prompt: "Doutor Poesia, pílula de hoje sobre ansiedade: frase exata com origem, gancho e legenda.",
  },
  {
    command: "coluna_pch_news",
    label: "Coluna PCH News",
    prompt: "Doutor Poesia, monta a coluna Pílula do Poeta do PCH News: trecho do poema + Para refletir, sem o poema inteiro.",
  },
  {
    command: "ferramenta",
    label: "Qual ferramenta indicar",
    prompt: "Doutor Poesia, qual ferramenta do PADH serve para uma pessoa que não sabe o que está sentindo? Explique o porquê e o próximo passo.",
  },
  {
    command: "exercicio_pch",
    label: "Exercício PCH",
    prompt: "Doutor Poesia, monta um exercício PCH curto para medo, a partir dos exercícios e do currículo do PADH.",
  },
  {
    command: "pendencias",
    label: "Pendências",
    prompt: "Doutor Poesia, o que falta hoje nas minhas frentes? Se não tiver fonte da agenda, diga o que falta conferir.",
  },
  {
    command: "vender",
    label: "Vender com preço conferido",
    prompt: "Doutor Poesia, prepara a venda do Verso-Gatilho. Confira o estado do preço e do checkout antes de anunciar qualquer valor.",
  },
];

interface ChatMessage {
  role: "user" | "jarvis" | "system";
  text: string;
  sources?: string[];
}

interface JarvisResponse {
  reply?: string;
  error?: string;
  detail?: string;
  knowledge_version?: string;
  sources?: string[];
}

const AdminJarvis = () => {
  const [command, setCommand] = useState<JarvisCommand>("livre");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "system",
      text: "Jarvis fechado do Evaldo dentro do PADH, só para ele estudar PADH/PCH. Toque em Falar com o Doutor Poesia e pergunte em voz alta — eu respondo falando e por escrito.",
    },
  ]);
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  // Voz natural do servidor (Gemini, gratuita). Sem voz de robô:
  // se o áudio não vier, fica só o texto.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speak = async (text: string) => {
    if (!voiceOn) return;
    try {
      const { data } = await supabase.functions.invoke<{
        audio_base64?: string;
        mime?: string;
      }>("jarvis-chat", { body: { action: "tts", text } });
      if (!data?.audio_base64) return;
      audioRef.current?.pause();
      const audio = new Audio(
        `data:${data.mime ?? "audio/wav"};base64,${data.audio_base64}`,
      );
      audioRef.current = audio;
      await audio.play();
    } catch {
      // Sem áudio, a resposta escrita continua na tela.
    }
  };

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: unknown })
        .webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          text: "Este navegador não tem reconhecimento de voz. No Chrome do computador funciona; por aqui, pode escrever.",
        },
      ]);
      return;
    }
    const recognition = new (SpeechRecognition as new () => {
      lang: string;
      interimResults: boolean;
      onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
      start: () => void;
      stop: () => void;
    })();
    recognition.lang = "pt-BR";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      if (transcript.trim()) void send(transcript, "livre");
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };
  const [notConfigured, setNotConfigured] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const scrollToEnd = () => {
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    });
  };

  const send = async (text: string, cmd: JarvisCommand) => {
    const message = text.trim();
    if (!message || sending) return;
    setSending(true);
    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setDraft("");
    scrollToEnd();

    try {
      const { data, error } = await supabase.functions.invoke<JarvisResponse>(
        "jarvis-chat",
        { body: { command: cmd, message } },
      );

      // supabase-js expõe o corpo de erro em error.context quando há resposta HTTP.
      let payload: JarvisResponse | null = data ?? null;
      if (error && !payload) {
        const context = (error as { context?: Response }).context;
        if (context) {
          try {
            payload = (await context.clone().json()) as JarvisResponse;
          } catch {
            payload = null;
          }
        }
      }

      if (payload?.error === "not_configured") {
        setNotConfigured(true);
        setMessages((prev) => [
          ...prev,
          {
            role: "system",
            text: payload.detail ??
              "Protótipo instalado, cérebro ainda não ligado no servidor.",
            sources: payload.sources,
          },
        ]);
      } else if (payload?.reply) {
        setNotConfigured(false);
        setMessages((prev) => [
          ...prev,
          { role: "jarvis", text: payload.reply!, sources: payload.sources },
        ]);
        void speak(payload.reply);
      } else if (payload?.error === "forbidden" || payload?.error === "unauthorized") {
        setMessages((prev) => [
          ...prev,
          {
            role: "system",
            text: "Acesso recusado pelo servidor. O Jarvis é fechado: só Evaldo, na allowlist/admin.",
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "system",
            text: "Não consegui falar com o Doutor Poesia agora. Nenhuma resposta foi inventada — tente de novo ou confira a configuração no servidor.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          text: "Falha de conexão com a função do Doutor Poesia. Nada foi publicado, enviado ou cobrado.",
        },
      ]);
    } finally {
      setSending(false);
      setCommand("livre");
      scrollToEnd();
    }
  };

  return (
    <PageLayout
      seo={{
        title: "Jarvis — Admin PADH",
        description: "Jarvis fechado do Evaldo dentro do PADH (Fase 1, só ele).",
        path: "/admin/jarvis",
      }}
      currentPage="Admin"
      loadingDelay={0}
    >
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground flex items-center gap-3">
              <Feather className="w-8 h-8 text-primary" aria-hidden />
              Jarvis do PADH
            </h1>
            <Badge
              variant="outline"
              className="bg-primary/5 text-primary border-primary/20 gap-2 px-3 py-1"
            >
              <ShieldCheck className="w-3 h-3" /> Fase 1 · só Evaldo
            </Badge>
          </div>

          {notConfigured && (
            <div
              role="status"
              className="mb-6 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-700 dark:text-amber-300"
            >
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Protótipo instalado, cérebro ainda não ligado. Falta configurar
                o modelo no servidor (ver <code>docs/JARVIS-PADH.md</code>) com
                custo aprovado por Evaldo.
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-2 mb-6" aria-label="Comandos rápidos">
            {QUICK_COMMANDS.map((item) => (
              <Button
                key={item.command}
                type="button"
                variant="outline"
                size="sm"
                disabled={sending}
                onClick={() => void send(item.prompt, item.command)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <Card className="border-primary/20 bg-card/50 backdrop-blur-sm overflow-hidden">
            <CardHeader className="bg-primary/5 border-b border-primary/10">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Bot className="w-5 h-5 text-primary" /> Conversa
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div
                ref={listRef}
                className="max-h-[480px] overflow-y-auto space-y-4 pr-1"
                aria-live="polite"
              >
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={
                      msg.role === "user"
                        ? "ml-auto max-w-[85%] rounded-2xl bg-primary/10 border border-primary/20 p-4"
                        : msg.role === "jarvis"
                          ? "mr-auto max-w-[85%] rounded-2xl bg-background border border-border p-4"
                          : "mr-auto max-w-[85%] rounded-2xl bg-muted/40 border border-border p-4 text-muted-foreground"
                    }
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      {msg.role === "user"
                        ? "Evaldo"
                        : msg.role === "jarvis"
                          ? "Doutor Poesia"
                          : "Sistema"}
                    </p>
                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                    {msg.sources && msg.sources.length > 0 && (
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        Fontes da base: {msg.sources.join(", ")}
                      </p>
                    )}
                  </div>
                ))}
                {sending && (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" /> Jarvis pensando…
                  </p>
                )}
              </div>

              <form
                className="mt-6 flex flex-col gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void send(draft, command);
                }}
              >
                <label htmlFor="jarvis-message" className="text-sm font-medium">
                  Fale com o Doutor Poesia
                </label>
                <Textarea
                  id="jarvis-message"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Ex.: Doutor Poesia, pílula de hoje sobre ansiedade"
                  maxLength={4000}
                  disabled={sending}
                />
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <p className="text-xs text-muted-foreground">
                    Publicar, enviar ou cobrar só com sua aprovação na versão exata.
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      aria-pressed={voiceOn}
                      onClick={() => {
                        if (voiceOn) audioRef.current?.pause();
                        setVoiceOn((value) => !value);
                      }}
                    >
                      {voiceOn ? (
                        <Volume2 className="w-4 h-4 mr-2" />
                      ) : (
                        <VolumeX className="w-4 h-4 mr-2" />
                      )}
                      {voiceOn ? "Voz ligada" : "Voz desligada"}
                    </Button>
                    <Button
                      type="button"
                      variant={listening ? "default" : "outline"}
                      aria-pressed={listening}
                      disabled={sending}
                      onClick={toggleListening}
                    >
                      {listening ? (
                        <MicOff className="w-4 h-4 mr-2" />
                      ) : (
                        <Mic className="w-4 h-4 mr-2" />
                      )}
                      {listening ? "Ouvindo… toque para parar" : "Falar com o Doutor Poesia"}
                    </Button>
                    <Button type="submit" disabled={sending || !draft.trim()}>
                      <Send className="w-4 h-4 mr-2" /> Enviar
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
          <JarvisAccessManager />
        </div>
      </section>
    </PageLayout>
  );
};

export default AdminJarvis;
