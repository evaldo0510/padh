import { vozJarvis, lerAparelho, pararLeitor, prefereAparelho, escolherVoz, semVoz } from "./vozCena";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Mic, Send, Volume2, X, Square, Play } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getGameJarvis, onGameAction, setGameVoiceStatus, useGameJarvis, type GameContext, type VoiceStatus } from "./gameBridge";

interface Msg { role: "user" | "jarvis" | "system"; text: string }
interface Recognition {
  lang: string; interimResults: boolean; continuous?: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: ((event: { error?: string }) => void) | null;
  start: () => void; stop: () => void; abort?: () => void;
}
const STATUS: Record<VoiceStatus,string> = {idle:"Pronto",listening:"Ouvindo…",thinking:"Preparando…",speaking:"Falando…","needs-play":"Aguardando reprodução",error:"Confira a mensagem"};
function chunks(text: string): string[] {
  const result: string[] = [];
  let remaining = text.trim();
  while (remaining) {
    if (remaining.length <= 1100) { result.push(remaining); break; }
    const prefix = remaining.slice(0, 1100);
    const punctuation = Math.max(prefix.lastIndexOf(". "),prefix.lastIndexOf("? "),prefix.lastIndexOf("! "),prefix.lastIndexOf("\n"));
    const split = punctuation > 500 ? punctuation + 1 : Math.max(prefix.lastIndexOf(" "), 500);
    result.push(remaining.slice(0, split).trim()); remaining = remaining.slice(split).trim();
  }
  return result;
}
const routes: Array<[RegExp,string,string]> = [
  [/laborat[oó]rio|mapa cerebral/,"/padh-games/laboratorio","o Laboratório Cerebral"],
  [/\be se[?.!…]*$|reviver a cena/,"/padh-games/e-se","E se…?"],
  [/despertar/,"/padh-games/batalha-invisivel","O Despertar"],
  [/batalha invis[ií]vel|cicatriz|pr[oó]logo/,"/padh-games/cicatriz-invisivel","A Cicatriz Invisível"],
  [/batalha interior/,"/padh-games/batalha-interior","a Batalha Interior"],
  [/autoimagem/,"/padh-games/prisao-autoimagem","Autoimagem"],
  [/pris[aã]o interior/,"/padh-games/prisao-interior","a Prisão Interior"],
  [/travessia/,"/padh-games/travessia","A Travessia"],
  [/in[ií]cio|home|menu|padh games/,"/","o menu do jogo"],
];

const JarvisFloatingButton: React.FC = () => {
  const location = useLocation(), navigate = useNavigate();
  const bridge = useGameJarvis();
  const ctx = bridge.context?.route === location.pathname ? bridge.context : null;
  const [open,setOpen] = useState(false);
  const [messages,setMessages] = useState<Msg[]>([]);
  const [draft,setDraft] = useState("");
  const [status,setStatus] = useState<VoiceStatus>("idle");
  const [live,setLive] = useState(false);
  const [local,setLocal]=useState(prefereAparelho);
  const alvoVoz=useRef('');
  const [retry,setRetry] = useState(false);
  const messagesRef = useRef<Msg[]>([]);
  const statusRef = useRef<VoiceStatus>("idle");
  const liveRef = useRef(false), openRef = useRef(false), token = useRef(0);
  const audioRef = useRef<HTMLAudioElement|null>(null);
  const recognitionRef = useRef<Recognition|null>(null);
  const resolvePlayback = useRef<(() => void)|null>(null);
  const retryRef = useRef<(() => void)|null>(null);
  const abortRef = useRef<AbortController|null>(null);
  const pathRef = useRef(location.pathname); pathRef.current = location.pathname;
  const tail = useRef<HTMLDivElement>(null);
  const current = () => {
    const b = getGameJarvis();
    return b.context?.route === pathRef.current ? b.context : null;
  };
  const isPaused = () => Boolean(current() && getGameJarvis().paused);
  const update = (s: VoiceStatus) => { statusRef.current=s; setStatus(s); setGameVoiceStatus(s); };
  const setLiveMode = (v:boolean) => { liveRef.current=v; setLive(v); };
  const show = (v:boolean) => { openRef.current=v; setOpen(v); };
  const append = (m:Msg) => { messagesRef.current=[...messagesRef.current,m].slice(-60); setMessages(messagesRef.current); };
  const stopMic = () => {
    const r=recognitionRef.current; recognitionRef.current=null;
    if (!r) return;
    r.onresult=null; r.onend=null; r.onerror=null;
    try { if(r.abort) r.abort(); else r.stop(); } catch { /* already stopped */ }
  };
  const cancel = () => {
    ++token.current;pararLeitor();alvoVoz.current="";
    abortRef.current?.abort(); abortRef.current=null;
    stopMic();
    const a=audioRef.current; audioRef.current=null;
    if(a){ a.pause(); a.removeAttribute("src"); }
    resolvePlayback.current?.(); resolvePlayback.current=null;
    retryRef.current=null; setRetry(false);
    setLiveMode(false); update("idle");
  };
  const close = () => { cancel(); show(false); };
  const fail = (text:string) => { setLiveMode(false); append({role:"system",text}); update("error"); };
  const valid = (id:number) => id===token.current && openRef.current && !isPaused();

  async function speak(text:string,id:number,roteiro=false):Promise<boolean> {
    if(!valid(id))return false;
    alvoVoz.current=text;
    const dispositivo=prefereAparelho();
    setLocal(dispositivo);
    if(dispositivo){
      update('speaking');
      const ok=await new Promise<boolean>(resolve=>{
        resolvePlayback.current=()=>resolve(false);
        lerAparelho(text,resolve);
      });
      if(!valid(id))return false;
      resolvePlayback.current=null;
      if(!ok){fail(semVoz);return false}
      update('idle');return true;
    }
    for(const part of chunks(text)) {
      if(!valid(id)) return false;
      update("thinking");
      const controller=new AbortController(); abortRef.current=controller;
      let src:string;
      try {
        src=await vozJarvis(part,controller.signal,roteiro);
        if(!valid(id))return false;
      } catch {
        if(valid(id)) fail("A voz do Jarvis está indisponível agora. Toque em “Ouvir pelo aparelho” para continuar.");
        return false;
      }
      const audio=new Audio(src); audioRef.current=audio;
      const played=await new Promise<boolean>(resolve=>{
        let settled=false;
        const finish=(ok:boolean)=>{
          if(settled)return; settled=true;
          audio.onended=null; audio.onerror=null;
          if(audioRef.current===audio){audioRef.current=null;resolvePlayback.current=null;retryRef.current=null;setRetry(false);}
          resolve(ok);
        };
        resolvePlayback.current=()=>finish(false);
        audio.onended=()=>finish(true);
        audio.onerror=()=>finish(false);
        const play=()=>{
          if(!valid(id)){finish(false);return;}
          setRetry(false);retryRef.current=null;update("speaking");
          void audio.play().catch((error:unknown)=>{
            if(!valid(id)||settled){finish(false);return;}
            if(error instanceof DOMException && error.name==="NotAllowedError"){
              retryRef.current=play;setRetry(true);update("needs-play");
            }else finish(false);
          });
        };
        play();
      });
      if(!valid(id))return false;
      if(!played){fail("Não foi possível reproduzir a voz natural neste dispositivo. Você pode ler a resposta ou tentar novamente.");return false;}
    }
    if(valid(id))update("idle");
    return valid(id);
  }

  function listen() {
    if(!openRef.current || isPaused() || !liveRef.current) return;
    stopMic();
    const browser=window as unknown as {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
    const SpeechRecognition=browser.SpeechRecognition??browser.webkitSpeechRecognition;
    if(!SpeechRecognition){fail("A conversa por microfone não está disponível neste navegador. Escreva abaixo; a resposta pode ser ouvida em voz natural.");return;}
    const id=token.current, recognition=new SpeechRecognition(); recognitionRef.current=recognition;
    recognition.lang="pt-BR"; recognition.interimResults=false; recognition.continuous=false;
    recognition.onresult=(event)=>{
      if(!valid(id)||recognitionRef.current!==recognition)return;
      const last=event.results[event.results.length-1]; const transcript=last?.[0]?.transcript?.trim();
      if(transcript && last.isFinal!==false){stopMic();void send(transcript);}
    };
    recognition.onend=()=>{
      if(recognitionRef.current!==recognition)return;
      recognitionRef.current=null;setLiveMode(false);if(valid(id))update("idle");
    };
    recognition.onerror=()=>{
      if(recognitionRef.current!==recognition)return;
      stopMic();if(valid(id))fail("Não consegui ouvir. Confira a permissão do microfone ou escreva sua mensagem.");
    };
    update("listening");
    try{recognition.start();}catch{stopMic();fail("Não consegui iniciar o microfone. Você ainda pode escrever.");}
  }
  function talk() {
    cancel();show(true);
    if(isPaused())return;
    setLiveMode(true);listen();
  }
  async function send(raw:string,ctxOverride?:GameContext) {
    const message=raw.trim().slice(0,4000);
    if(!message || isPaused() || statusRef.current==="thinking")return;
    const context=ctxOverride??current();
    const resume=liveRef.current; cancel();show(true);setLiveMode(resume);
    const id=token.current;
    const history=messagesRef.current.filter(m=>m.role!=="system").slice(-8).map(m=>({role:m.role==="user"?"user":"assistant",content:m.text.slice(0,1000)}));
    append({role:"user",text:message});setDraft("");
    const lower=message.toLowerCase();
    if(/^(jarvis,?\s*)?(abre|abrir|vai para|ir para|mostra|mostrar)\b/.test(lower)){
      const hit=(context&&/pris[aã]o interior/.test(lower)) ? [/pris[aã]o interior/,"/padh-games/prisao-interior","a Prisão Interior"] as const : routes.find(([pattern])=>pattern.test(lower));
      if(hit){append({role:"jarvis",text:"Abrindo "+hit[2]+"."});navigate(hit[1]);cancel();return;}
    }
    update("thinking");
    const controller=new AbortController();abortRef.current=controller;
    try{
      const {data,error}=await supabase.functions.invoke<{reply?:string;error?:string;detail?:string}>("jarvis-chat",{
        body:{command:"livre",message,history,...(context?{game_context:{...context,text:context.text.slice(0,6000)}}:{})},
        signal:controller.signal
      });
      if(!valid(id))return;
      if(error||!data?.reply){fail("O Doutor Poesia não conseguiu responder agora. Tente novamente em instantes.");return;}
      append({role:"jarvis",text:data.reply});
      const ok=await speak(data.reply,id);
      if(ok&&valid(id)&&liveRef.current)listen();
    }catch{
      if(valid(id))fail("Falha de conexão com o Doutor Poesia. Tente novamente.");
    }
  }
  async function read(context?:GameContext) {
    if(isPaused())return;
    const game=context??current();
    const text=game?.text??((window.getSelection()?.toString().trim()||document.querySelector("main")?.innerText||"").trim());
    if(!text.trim())return;
    cancel();show(true);const id=token.current;
    append({role:"system",text:game?"Leitura da etapa: "+game.roomTitle+" · "+game.stageTitle:"Lendo o conteúdo selecionado ou principal da página."});
    await speak(text.slice(0,6000),id,Boolean(game));
  }
  const actionRef=useRef<(action:"talk"|"read"|"explain"|"stop",c:GameContext)=>void>(()=>{});
  actionRef.current=(action,c)=>{
    if(c.route!==pathRef.current)return;
    if(action==="stop"){cancel();return;}
    if(isPaused())return;
    if(action==="talk")talk();
    if(action==="read")void read(c);
    if(action==="explain"){cancel();show(true);void send("Explique a etapa atual do jogo e sua metáfora com um exemplo fictício, sem revelar a resposta do desafio.",c);}
  };
  useLayoutEffect(()=>onGameAction((a,c)=>actionRef.current(a,c)),[]);
  const contextKey=JSON.stringify(ctx);
  const lastKey=useRef(contextKey+"|"+location.pathname+"|"+bridge.paused);
  useLayoutEffect(()=>{
    const key=contextKey+"|"+location.pathname+"|"+bridge.paused;
    if(lastKey.current!==key){lastKey.current=key;cancel();setDraft("");if(location.pathname==='/padh-games/e-se')show(false);}
  },[contextKey,location.pathname,bridge.paused]);
  const cleanup=useRef(cancel);cleanup.current=cancel;
  useEffect(()=>{
    const hidden=()=>{if(document.hidden)cleanup.current()};
    document.addEventListener("visibilitychange",hidden);
    return ()=>{document.removeEventListener("visibilitychange",hidden);cleanup.current()};
  },[]);
  useEffect(()=>{
    let identity:string|null|undefined;
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
      const next=session?.user.id??null;
      if(identity!==undefined&&identity!==next){cleanup.current();messagesRef.current=[];setMessages([]);setDraft("");}
      identity=next;
    });
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{tail.current?.scrollIntoView({block:"nearest"});},[messages,open]);
  const blocked=Boolean(ctx&&bridge.paused);
  if(location.pathname==='/'||location.pathname.startsWith('/jogo')||location.pathname.startsWith('/padh-games')) return null; // Doutor Poesia faz parte do jogo, sem ícone separado
  return <>
    {open&&<div data-jarvis-panel className="fixed bottom-40 right-4 z-[90] flex max-h-[70vh] w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl border border-primary/25 bg-background/95 text-foreground shadow-2xl backdrop-blur" role="dialog" aria-label="Conversa com o Doutor Poesia" onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();close();}e.stopPropagation();}}>
      <div className="flex items-center justify-between border-b border-primary/15 bg-primary/5 px-4 py-3">
        <div className="flex items-center gap-2"><img src="/imagens/doutor-poesia-personagem.webp" alt="" className="h-10 w-10 rounded-full object-cover object-top ring-2 ring-amber-400/60"/><div><strong className="text-sm">Doutor Poesia</strong><p className="text-xs" role="status">{blocked?"Jogo pausado":STATUS[status]}</p></div></div>
        <button type="button" aria-label="Fechar o Doutor Poesia" className="rounded-full p-2" onClick={close}><X className="h-5 w-5"/></button>
      </div>
      {ctx&&<p className="border-b border-primary/15 px-4 py-2 text-xs">{ctx.roomTitle} · {ctx.stageTitle}</p>}
      <div className="min-h-16 flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {messages.length===0&&<p className="text-sm">{ctx?"Estou aqui para conversar sobre esta etapa. Você pode escrever, ouvir ou ativar o microfone.":"Olá! Sou o Doutor Poesia. Como posso ajudar?"}</p>}
        {messages.map((m,i)=><div key={i} className={m.role==="user"?"ml-auto max-w-[85%] rounded-2xl border border-primary/20 bg-primary/10 p-3":"mr-auto max-w-[95%] rounded-2xl border border-border bg-card p-3"}><p className="whitespace-pre-wrap break-words text-sm">{m.text}</p></div>)}<div ref={tail}/>
      </div>
      {!ctx&&<div className="flex flex-wrap gap-2 border-t border-primary/15 px-3 pt-3">{["Quero viver o PADH","Quero estudar a formação","Quero ver a ciência","Tenho uma dúvida"].map(label=><button key={label} type="button" disabled={status==="thinking"} onClick={()=>void send(label)} className="rounded-full border border-amber-400/50 px-3 py-1.5 text-xs">{label}</button>)}</div>}
      <div className="flex flex-wrap items-center gap-2 border-t border-primary/15 px-3 pt-2">
        {!blocked&&(ctx||alvoVoz.current)&&<button type="button" className="min-h-11 rounded-full bg-amber-200 px-3 py-2 text-sm font-semibold text-purple-950" onClick={()=>{
          const texto=alvoVoz.current||ctx?.text;
          if(!texto)return;
          const novo=!local;
          cancel();escolherVoz(novo);setLocal(novo);
          void speak(texto,token.current);
        }}>{local?'Ouvir com Jarvis':'Ouvir pelo aparelho'}</button>}
        {retry&&<button type="button" className="flex items-center gap-1 rounded border p-2 text-xs" onClick={()=>retryRef.current?.()}><Play size={16}/> Reproduzir voz</button>}
        {(status!=="idle"||live)&&<button type="button" className="flex items-center gap-1 rounded border p-2 text-xs" onClick={cancel}><Square size={14}/> Parar voz e microfone</button>}
        {live&&<small>Conversa ao vivo ativa</small>}
      </div>
      <form className="flex items-center gap-2 p-3" onSubmit={e=>{e.preventDefault();void send(draft);}}>
        <button type="button" disabled={blocked} aria-label={ctx?"Ouvir esta etapa em voz natural":"Ouvir esta página em voz natural"} className="rounded-full border border-primary/25 p-2" onClick={()=>void read()}><Volume2 size={20}/></button>
        <button type="button" disabled={blocked} aria-pressed={live} aria-label="Ativar conversa por microfone" className="rounded-full border border-primary/25 p-2" onClick={live&&status==="listening"?cancel:talk}><Mic size={20}/></button>
        <input disabled={blocked} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Ou escreva aqui…" aria-label="Mensagem ao Doutor Poesia" maxLength={4000} className="min-w-0 flex-1 rounded-full border border-border bg-background px-3 py-2 text-sm"/>
        <button type="submit" disabled={blocked||status==="thinking"||!draft.trim()} aria-label="Enviar" className="rounded-full bg-primary p-2 text-primary-foreground disabled:opacity-40"><Send size={20}/></button>
      </form>
      <p className="px-3 pb-3 text-xs text-muted-foreground">Compartilhe apenas o que desejar enviar ao assistente. Experiência educativa, sem diagnóstico ou promessa de cura.</p>
    </div>}
    {!ctx&&<button type="button" aria-label={open?"Fechar o Doutor Poesia":"Abrir o Doutor Poesia e conversar"} aria-expanded={open} onClick={()=>open?close():talk()} className={`fixed ${["/","/padh-games"].includes(location.pathname)?"bottom-2":location.pathname==="/padh-games/travessia"?"top-20":"bottom-28"} right-4 z-[90] flex items-center gap-2 rounded-full border border-amber-400/50 bg-[#170D2B]/95 py-2.5 pl-3 pr-4 text-amber-300 shadow-2xl backdrop-blur transition hover:scale-105`} ><img src="/imagens/doutor-poesia-personagem.webp" alt="" className="h-9 w-9 rounded-full object-cover object-top ring-2 ring-amber-400/70"/><span className="text-sm font-bold tracking-wide">Doutor Poesia</span></button>}
  </>;
};
export default JarvisFloatingButton;

