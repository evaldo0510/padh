import { useCallback, useEffect, useRef, useState } from "react";
import { Headphones, MessageCircle, Mic, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useGameGuideMemory } from "./GameGuideProvider";

export type GameGuideContext = {
  world: "laboratorio" | "prisao-interior";
  room: string;
  phase: "explore" | "dialogue" | "clues" | "challenge" | "reflect" | "practice" | "finish";
  round?: number;
  clues?: number;
  completed: string[];
};
type Props = { context: GameGuideContext; narration: string; sceneKey: string; paused?: boolean };
type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((event:{results: ArrayLike<ArrayLike<{transcript:string}>>}) => void) | null;
  onerror: (() => void) | null; onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};
type RecognitionCtor = new () => Recognition;
const btn = "min-h-11 h-auto whitespace-normal text-left border-[#9274bd] bg-[#20123a] text-[#f5efe0] hover:bg-[#382354] hover:text-white";
function useVoice() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const token = useRef(0);
  const [status,setStatus] = useState<"idle"|"loading"|"playing"|"blocked"|"error">("idle");
  const stop = useCallback(() => { token.current++; if(audio.current){audio.current.pause();audio.current.removeAttribute("src");audio.current.load();audio.current=null;} setStatus("idle"); },[]);
  useEffect(()=>()=>{token.current++;audio.current?.pause();},[]);
  const play = useCallback(async (text:string) => {
    stop();
    const request = ++token.current;
    setStatus("loading");
    try {
      const {data,error} = await supabase.functions.invoke<{audio_base64?:string;mime?:string}>("jarvis-chat",{body:{action:"tts",text:text.slice(0,1500)}});
      if (token.current !== request) return;
      if(error || !data?.audio_base64) {setStatus("error");return;}
      if (data.mime && data.mime !== "audio/wav" && data.mime !== "audio/mpeg") {setStatus("error");return;}
      const player = new Audio(`data:${data.mime??"audio/wav"};base64,${data.audio_base64}`);
      audio.current=player; player.onended=()=>{if(token.current===request)setStatus("idle");};
      player.onerror=()=>{if(token.current===request)setStatus("error");};
      try {await player.play();if(token.current===request)setStatus("playing");}
      catch {if(token.current===request)setStatus("blocked");}
    } catch {if(token.current===request)setStatus("error");}
  },[stop]);
  const resume = async () => {try {await audio.current?.play();setStatus("playing");}catch{setStatus("blocked");}};
  return {status,play,stop,resume};
}

export default function GameGuide({context,narration,sceneKey,paused=false}:Props) {
  const memory = useGameGuideMemory();
  const [open,setOpen] = useState(false);
  const [ready,setReady] = useState<"unverified"|"checking"|"ready"|"unavailable">("unverified");
  const {consent,setConsent,auto,setAuto}=memory;
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [listening,setListening] = useState(false);
  const generation = useRef(0);
  const recognition = useRef<Recognition|null>(null);
  const latestScene = useRef(sceneKey);
  latestScene.current=sceneKey;
  const voice = useVoice();
  const {stop,play} = voice;
  useEffect(()=>{generation.current++;setMessage("");setBusy(false);setError("");recognition.current?.abort();setListening(false);stop();},[memory.resetVersion,stop]);
  const recognitionWindow = typeof window === "undefined" ? undefined : window as unknown as {SpeechRecognition?:RecognitionCtor; webkitSpeechRecognition?:RecognitionCtor};
  const RecognitionApi = recognitionWindow?.SpeechRecognition ?? recognitionWindow?.webkitSpeechRecognition;
  useEffect(()=>{
    generation.current++; setBusy(false); setError(""); setMessage(""); recognition.current?.abort(); setListening(false); stop();
    if(auto&&!paused&&narration.trim()) void play(narration);
    return stop;
    // sceneKey encodes authored scene changes; never use the player draft as narration.
  },[sceneKey,auto,paused,stop,play,narration]);
  useEffect(()=>()=>{generation.current++;recognition.current?.abort();},[]);
  // Older deployed Jarvis versions fall through to invalid_message for this
  // content-free capability probe; never send a player's message to them.
  useEffect(()=>{
    if(!open||ready==="ready")return;
    let cancelled=false;
    setReady("checking");
    supabase.functions.invoke<{game_chat?:boolean;version?:number;memory?:string}>("jarvis-chat",{body:{action:"game_capabilities"}})
      .then(({data,error:probeError})=>{if(!cancelled)setReady(!probeError&&data?.game_chat===true&&data.version===1&&data.memory==="session_only"?"ready":"unavailable");})
      .catch(()=>{if(!cancelled)setReady("unavailable");});
    return ()=>{cancelled=true;};
    // Probe on opening; do not retry repeatedly on network failure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[open]);
  const clear = () => {generation.current++;memory.reset();setMessage("");setError("");setBusy(false);recognition.current?.abort();setListening(false);stop();};
  const send = async (text:string) => {
    const clean=text.trim().slice(0,800);
    if(!clean||!consent||ready!=="ready"||busy||paused)return;
    const request=++generation.current, account=memory.generation(), scene=latestScene.current;
    setBusy(true);setError("");
    const previous=memory.turns;
    try {
      const {data,error:invokeError}=await supabase.functions.invoke<{reply?:string;memory?:string}>("jarvis-chat",{
        body:{action:"game_chat",consent:true,...context,history:previous,message:clean},
      });
      if(generation.current!==request||memory.generation()!==account||latestScene.current!==scene)return;
      if(invokeError||!data?.reply||data.memory!=="session_only"){
        setError("A conversa está indisponível agora. Você pode ler a orientação e continuar sem IA.");
        return;
      }
      memory.append([{role:"user",content:clean},{role:"assistant",content:data.reply}]);
      setMessage("");
      if(auto)void play(data.reply);
    }catch{if(generation.current===request)setError("Não consegui conversar agora. Continue pela orientação da sala.");}
    finally{if(generation.current===request)setBusy(false);}
  };
  const mic = () => {
    if(!RecognitionApi||!consent||ready!=="ready"||paused)return;
    if(listening){recognition.current?.stop();return;}
    stop();
    try {
      const rec=new RecognitionApi(); recognition.current=rec; rec.lang="pt-BR";rec.interimResults=false;rec.continuous=false;
      rec.onresult=e=>{const transcript=e.results[0]?.[0]?.transcript;if(transcript)setMessage(transcript.slice(0,800));};
      rec.onerror=()=>{setError("Microfone indisponível. Você pode digitar.");setListening(false);};
      rec.onend=()=>setListening(false); rec.start();setListening(true);
    }catch{setError("Microfone indisponível. Você pode digitar.");}
  };
  return <aside className="mt-4 rounded-2xl border border-[#9475bb]/60 bg-[#1e1137] p-4 text-[#f5efe0] space-y-3" aria-label="Doutor Poesia dentro do jogo">
    <div className="flex items-center gap-3">
      <img src="/imagens/doutor-poesia-personagem.webp" alt="" className="h-12 w-12 rounded-full object-cover object-top border border-[#f2c14e]/60"/>
      <div><h3 className="font-serif text-lg text-[#f2c14e]">Doutor Poesia</h3><p className="text-xs text-[#d9cce9]">Seu guia nesta cena · PCH</p></div>
    </div>
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" className={btn} onClick={()=>void play(narration)} disabled={paused||voice.status==="loading"}><Headphones className="mr-2 h-4 w-4"/>Ouvir orientação</Button>
      <Button type="button" variant="outline" className={btn} aria-pressed={auto} onClick={()=>setAuto(v=>!v)} disabled={paused}><Volume2 className="mr-2 h-4 w-4"/>{auto?"Narração ligada":"Ativar narração automática"}</Button>
      {voice.status!=="idle"&&<Button type="button" className={btn} variant="outline" onClick={()=>{setAuto(false);stop();}}><Square className="mr-2 h-4 w-4"/>Parar voz</Button>}
      {voice.status==="blocked"&&<Button type="button" variant="outline" className={btn} onClick={()=>void voice.resume()}>Tocar áudio</Button>}
    </div>
    {voice.status==="loading"&&<p role="status" className="text-xs">Preparando a voz natural...</p>}
    {voice.status==="error"&&<p role="status" className="text-xs">A voz não está disponível. A orientação permanece escrita na tela.</p>}
    {voice.status==="blocked"&&<p role="status" className="text-xs">Seu navegador bloqueou a narração automática. Toque em “Tocar áudio”.</p>}
    <Button type="button" className="min-h-11 h-auto bg-[#f2c14e] hover:bg-[#ffda78] text-[#211437]" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><MessageCircle className="mr-2 h-4 w-4"/>{open?"Fechar conversa":"Conversar com o Doutor"}</Button>
    {open&&<div className="space-y-3 border-t border-[#9274bd]/40 pt-3">
      <p className="text-xs leading-relaxed text-[#cfc4e8]">Conversa educativa sobre o jogo, não atendimento clínico. Ao enviar sua pergunta, ela e as mensagens recentes serão processadas pelo serviço de IA do PADH. O jogo não grava essa conversa no banco ou navegador; a memória é desta visita. Não compartilhe informações íntimas, nomes ou dados de saúde.</p>
      {ready!=="ready"&&<p role="status" className="text-xs text-[#ffe0a3]">{ready==="unavailable"?"O diálogo contextual ainda não está disponível neste ambiente. Você pode ouvir as orientações e jogar normalmente.":"Verificando disponibilidade do guia..."}</p>}
      <label className="flex gap-2 items-start text-sm"><input type="checkbox" disabled={ready!=="ready"} checked={consent} onChange={e=>{setConsent(e.target.checked);if(!e.target.checked)clear();}} className="mt-1" />Concordo em enviar minhas perguntas ao guia de IA.</label>
      {memory.turns.length>0&&<div role="log" aria-label="Conversa nesta visita" className="space-y-2 max-h-72 overflow-auto">{memory.turns.map((t,i)=><div key={i} className={`p-3 rounded-xl text-sm whitespace-pre-wrap ${t.role==="user"?"ml-5 bg-[#34244d]":"mr-5 bg-[#281b45]"}`}><strong className="block text-xs text-[#f2c14e]">{t.role==="user"?"Você":"Doutor Poesia"}</strong>{t.content}{t.role==="assistant"&&<Button type="button" size="sm" variant="ghost" className="text-[#ffe0a3] block mt-1" onClick={()=>void play(t.content)} disabled={paused}>Ouvir resposta</Button>}</div>)}</div>}
      <form onSubmit={e=>{e.preventDefault();void send(message);}} className="space-y-2">
        <label htmlFor="guide-question" className="block text-sm">Sua pergunta</label>
        <textarea id="guide-question" rows={2} value={message} maxLength={800} onChange={e=>setMessage(e.target.value)} disabled={ready!=="ready"||!consent||busy||paused} placeholder="Ex.: O que o espelho representa?" className="w-full min-h-12 rounded-xl border border-[#9274bd] bg-[#10091d] p-3"/>
        <div className="flex flex-wrap gap-2">
          {RecognitionApi&&<><Button type="button" variant="outline" className={btn} disabled={ready!=="ready"||!consent||paused||busy} onClick={mic}><Mic className="mr-2 h-4 w-4"/>{listening?"Parar ditado":"Ditar pergunta"}</Button><span className="text-xs text-[#cfc4e8]">O reconhecimento de fala do navegador pode usar seu próprio serviço. Revise antes de enviar.</span></>}
          <Button type="submit" disabled={ready!=="ready"||!consent||!message.trim()||busy||paused} className="min-h-11 bg-[#f2c14e] text-[#211437] hover:bg-[#ffda78]">{busy?"Aguardando...":"Enviar pergunta"}</Button>
          <Button type="button" variant="outline" className={btn} onClick={clear}>Apagar conversa da visita</Button>
        </div>
      </form>
      {error&&<p role="status" className="text-sm text-[#e9c67f]">{error}</p>}
    </div>}
  </aside>;
}
