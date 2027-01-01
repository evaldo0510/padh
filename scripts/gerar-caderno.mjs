// Use the same authored routes, illustrations and progress in the standalone player.
import { readFileSync, writeFileSync } from "node:fs";

const html=readFileSync('src/pages/folha.html','utf8');
const controls=`<nav style="position:sticky;z-index:5;top:0;background:#170f24;padding:6px 4vw;display:flex;flex-wrap:wrap;align-items:center;gap:10px">
<script defer src="/padh-som-v1.js"></script><button data-padh-som onclick="silence()">Testar som</button><a href="/padh-games/e-se" style="color:#ffe0a3">Versão com Jarvis</a>
<button id="falar" style="margin-left:auto">Ouvir pelo aparelho</button>
<small role="status" id="audioStatus"></small></nav>`;
const reader=String.raw`
const device=window.speechSynthesis;
const btn=document.getElementById('falar'),msg=document.getElementById('audioStatus');
let spoken=null,version=0;
function silence(){
 version++;msg.textContent='';btn.textContent='Ouvir pelo aparelho';
 if(spoken){spoken=null;device.cancel()}
}
function unavailable(){
 silence();msg.textContent='Confira se há uma voz em português instalada no aparelho.';
}
btn.onclick=()=>{
 if(spoken){silence();return}
 if(!device||!window.SpeechSynthesisUtterance)return unavailable();
 const list=device.getVoices();
 const pt=list.filter(v=>/^pt([-_]|$)/i.test(v.lang));
 let savedVoice='';try{savedVoice=localStorage.getItem('padh.voz.pt.v1')}catch{}
 const voice=pt.find(v=>v.voiceURI===savedVoice)||pt.find(v=>/^pt[-_]BR/i.test(v.lang)&&v.localService)||pt.find(v=>/^pt[-_]BR/i.test(v.lang))||pt[0];

 const parts=current.text.match(/.{1,145}(?:\s|$)|\S+/gu)||[];
 const round=++version;
 btn.textContent='Parar leitura';msg.textContent='';
 function read(){
  if(round!==version)return;
  const part=parts.shift();if(!part){silence();return}
  const u=new SpeechSynthesisUtterance(part.trim());spoken=u;u.lang=voice?.lang||'pt-BR';u.rate=.96;
  if(voice)u.voice=voice;
  u.onend=read;u.onerror=()=>{if(round===version)unavailable()};
  try{if(device.paused)device.resume();device.speak(u)}catch{unavailable()}
 }
 read();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
window.addEventListener('pagehide',silence);
`;
const standalone=html
 .replace('<main>',controls+'<main>')
 .replace("const direto = '__ENTRADA__' === 'curto';","const direto=new URLSearchParams(location.search).get('historia')!=='completa';")
 .replace('function send(message){',`function send(message){
  const links={menu:'/padh-games',livro:'/caderno.html?historia=completa',curto:'/caderno.html',despertar:'/padh-games/batalha-invisivel'};
  if(message.open && Object.hasOwn(links,message.open))location.assign(links[message.open]);`)
 .replace("function sync(){","function sync(){silence();btn.disabled=document.body.classList.contains('rest');")
 .replace('Use o botão Doutor Poesia para conversar.', 'Para conversar com o Doutor Poesia, abra a versão com Jarvis.')
 .replace('const G={};',()=>reader+'\nconst G={};');
if(!standalone.includes('const device=')||standalone.includes('__ENTRADA__')) throw Error('Revisar entrada do caderno');
writeFileSync('public/caderno.html',standalone);
