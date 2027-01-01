// Generates only the eight prewritten public MVP lines through the existing Jarvis TTS.
// Dry-run by default. Explicit --generate and configuration are required. Never logs credentials.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const manifestFile=resolve(root,'src/content/jarvis-narracoes.json');
const scenes=JSON.parse(readFileSync(resolve(root,'src/content/jogo-mvp-cenas.json'),'utf8'));
const expected={voice:'Charon',model:'gemini-2.5-flash-preview-tts'};
const manifest=JSON.parse(readFileSync(manifestFile,'utf8'));
if(manifest.voice!==expected.voice||manifest.model!==expected.model) throw Error('Manifesto de voz incompatível.');
const args=process.argv.slice(2);
const generate=args.includes('--generate');
const limitarg=args.find(arg=>arg.startsWith('--limit='));
const limit=limitarg?Number(limitarg.split('=')[1]):scenes.length;
if(!Number.isInteger(limit)||limit<1||limit>scenes.length) throw Error('Limite inválido.');
const published=resolve(root,'public/narracao-jarvis');
const hash=(text)=>createHash('sha256').update(text).digest('hex').slice(0,16);
function validWav(buf){return buf.length>44 && buf.subarray(0,4).toString()==='RIFF' && buf.subarray(8,12).toString()==='WAVE'}
const pending=[];
for(const cena of scenes){
  if(!/^[a-z-]+$/.test(cena.id)||!cena.fala||cena.fala.length>1500)throw Error('Cena inválida.');
  const name=cena.id+'-'+hash(cena.fala)+'.wav';
  const arquivo='/narracao-jarvis/'+name;
  const file=resolve(published,name);
  if(manifest.clips[cena.id]?.texto===cena.fala&&manifest.clips[cena.id]?.arquivo===arquivo&&existsSync(file)&&validWav(readFileSync(file)))continue;
  pending.push({cena,arquivo,file});
}
console.log(`${scenes.length-pending.length}/${scenes.length} gravações válidas. ${pending.length} pendentes.`);
if(!generate||!pending.length){if(!generate)console.log('Simulação: nenhuma chamada ao Jarvis.');process.exit(0)}
const url=new URL(process.env.JARVIS_SUPABASE_URL||process.env.VITE_SUPABASE_URL||'');
if(url.protocol!=='https:'||url.hostname!=='njbgkrgynskcbwomipua.supabase.co')throw Error('Use o projeto Supabase PADH autorizado.');
const key=process.env.JARVIS_SUPABASE_PUBLISHABLE_KEY||process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if(!key)throw Error('Informe a chave pública do projeto pela variável de ambiente, nunca no repositório.');
const endpoint=new URL('/functions/v1/jarvis-chat',url);
mkdirSync(published,{recursive:true});
for(const {cena,arquivo,file} of pending.slice(0,limit)){
  let response;
  try{
    response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+key},body:JSON.stringify({action:'tts',text:cena.fala}),signal:AbortSignal.timeout(60000)});
  }catch{console.error('Jarvis indisponível. Parou sem novas tentativas.');process.exitCode=1;break}
  if(!response.ok){console.error(`Jarvis retornou HTTP ${response.status}. Parou sem novas tentativas; gravações já válidas preservadas.`);process.exitCode=1;break}
  let data;try{data=await response.json()}catch{console.error('Resposta inválida.');process.exitCode=1;break}
  const b64=data.audio_base64||data.audio;
  const wav=typeof b64==='string'?Buffer.from(b64,'base64'):Buffer.alloc(0);
  if((data.mime&&data.mime!=='audio/wav')||!validWav(wav)||wav.length>2_000_000){console.error('Áudio ausente, inválido ou grande demais. Parou.');process.exitCode=1;break}
  writeFileSync(file,wav);
  manifest.clips[cena.id]={texto:cena.fala,arquivo};
  writeFileSync(manifestFile,JSON.stringify(manifest,null,2)+'\n');
  console.log('Gravada: '+cena.id);
}
