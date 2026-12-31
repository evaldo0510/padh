import { useNavigate } from "react-router-dom";
import Travessia, { type RecordJourney } from "@/games/travessia/Travessia";
import { supabase } from "@/integrations/supabase/client";

const KEY = "padh-travessia-2";
let audio: HTMLAudioElement | null = null;

async function speak(text: string, signal: AbortSignal) {
  const { data, error } = await supabase.functions.invoke<{ audio_base64?: string }>("jarvis-chat", { body: { action: "tts", text }, signal });
  if (error || !data?.audio_base64) throw new Error("tts");
  audio?.pause();
  audio = new Audio(`data:audio/wav;base64,${data.audio_base64}`);
  await new Promise<void>((resolve, reject) => {
    const onAbort = () => { audio?.pause(); resolve(); };
    signal.addEventListener("abort", onAbort, { once: true });
    audio!.onended = () => resolve();
    audio!.onerror = () => reject(new Error("audio"));
    audio!.play().catch(reject);
  });
}

async function save(record: RecordJourney) {
  localStorage.setItem(KEY, JSON.stringify(record));
}

function initial(): RecordJourney | undefined {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) as RecordJourney : undefined; } catch { return undefined; }
}

export default function TravessiaDois() {
  const navigate = useNavigate();
  return <Travessia speak={speak} save={save} initial={initial()} onExit={() => navigate("/padh-games")}
    assets={{ entrada: "/imagens/jornada-despertar.webp", porta: "/imagens/jornada-sombra.webp", silencio: "/imagens/mapa-cerebral.webp", espelho: "/imagens/diagnostico.webp", pedra: "/imagens/poema-funil.webp", batalha: "/imagens/encenacao-poetica.webp", poema: "/imagens/jornada-expansao.webp", viver: "/imagens/jornada-reprogramacao.webp" }}
    character={<img src="/imagens/doutor-poesia-personagem.webp" alt="" style={{ maxHeight: "38vh", objectFit: "contain" }} />} />;
}
