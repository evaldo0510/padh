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

// The game deliberately has no system-speech fallback. Preserve captions and offer retry.
export const avisoVozJarvis = "A voz natural do Jarvis está temporariamente indisponível. Continue lendo ou tente novamente em instantes.";
