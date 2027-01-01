import { supabase } from "@/integrations/supabase/client";

// Cache bounded to public, prewritten scenes. Never store chat replies or personal notes.
const clips = new Map<string,string>();
let proximaTentativa = 0;
export async function vozJarvis(text: string, signal: AbortSignal, roteiro=false) {
  const cached = roteiro ? clips.get(text) : undefined;
  if (cached) return cached;
  if (Date.now() < proximaTentativa) throw new Error('indisponível');
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal.aborted) abort();
  signal.addEventListener('abort',abort);
  const timer = setTimeout(abort,15000);
  try {
    const {data,error}=await supabase.functions.invoke<{audio_base64?:string;audio?:string;mime?:string}>(
      "jarvis-chat",{body:{action:"tts",text},signal:controller.signal}
    );
    if (signal.aborted) throw new Error('cancelado');
    const audio64 = data?.audio_base64 || data?.audio;
    if (error || !audio64 || (data.mime && data.mime!=='audio/wav')) {
      const code=error?.context?.status;
      if(code===429||code===502||code===503) proximaTentativa=Date.now()+30000;
      throw new Error('sem áudio');
    }
    const src='data:audio/wav;base64,'+audio64;
    if(roteiro && src.length<2500000){
      if(clips.size>=4) clips.delete(Array.from(clips.keys())[0]);
      clips.set(text,src);
    }
    return src;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort',abort);
  }
}

export function temLeitor(){
  return typeof window!=='undefined' && !!window.speechSynthesis && !!window.SpeechSynthesisUtterance;
}

// Explicit user choice. Prefer a local Brazilian voice; keep the selected voice audible on iOS.
let active: SpeechSynthesisUtterance | undefined;
let interrupted: (()=>void) | undefined;
export function pararLeitor(){
  if(!active) return;
  active.onend=active.onerror=null;
  active=undefined;
  const release=interrupted;
  interrupted=undefined;
  window.speechSynthesis.cancel();
  release?.();
}
export function lerAparelho(text:string,done:(ok:boolean)=>void){
  pararLeitor();
  if(!temLeitor()) {done(false);return}
  const synth=window.speechSynthesis;
  const parts=text.match(/[^.!?。\n]+[.!?…]*|[^\s]+/gu)?.flatMap(s=>s.match(/.{1,145}(?:\s|$)|\S+/gu)||[]).filter(s=>s.trim())||[];
  const score=(v:SpeechSynthesisVoice)=>Number(/^pt[-_]BR/i.test(v.lang))*10+
    Number(v.localService)*2+Number(/premium|enhanced|natural|aprimorada|neural/i.test(v.name))*4;
  const voices=synth.getVoices();
  let selected='';
  try {selected=localStorage.getItem('padh.voz.pt.v1')||''}catch { /* Automatic voice */ }
  const voice=voices.find(v=>/^pt([-_]|$)/i.test(v.lang)&&v.voiceURI===selected)||voices.filter(v=>/^pt([-_]|$)/i.test(v.lang)).sort((a,b)=>score(b)-score(a))[0];

  interrupted=()=>done(true);
  function next(){
    const part=parts.shift();
    if(!part){active=undefined;interrupted=undefined;done(true);return}
    const u=new SpeechSynthesisUtterance(part.trim());
    active=u;u.lang=voice?.lang||'pt-BR';u.rate=0.96;
    if(voice)u.voice=voice;
    u.onend=()=>{if(active===u)next()};
    u.onerror=()=>{if(active===u){active=undefined;interrupted=undefined;done(false)}};
    try {if(synth.paused)synth.resume();synth.speak(u)}
    catch {active=undefined;interrupted=undefined;done(false)}
  }
  next();
}

const pref='padh.narrador.v1';
let local=false;
export function prefereAparelho(){
  return false; // Doutor Poesia sempre com a voz do Jarvis, igual ao site. Nunca a voz robótica do aparelho.
}
export function escolherVoz(useDevice:boolean){
  local=useDevice;
  try {localStorage.setItem(pref,useDevice?'local':'jarvis')} catch { /* Only this tab. */ }
}
export const semVoz='Não foi possível ler em português. Confira o volume e a voz em português nas configurações de fala do aparelho.';
