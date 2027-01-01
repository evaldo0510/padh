// Use the same authored routes, illustrations and progress in the standalone player.
import { readFileSync, writeFileSync } from "node:fs";

const html=readFileSync('src/pages/folha.html','utf8');
const controls=`<nav style="position:sticky;z-index:5;top:0;background:#170f24;padding:6px 4vw;display:flex;flex-wrap:wrap;align-items:center;gap:10px">
<a href="/padh-games/e-se" style="color:#ffe0a3">Ouvir com a voz natural do Jarvis</a>
<small>Esta versão leve é somente leitura.</small></nav>`;
const standalone=html
 .replace('<main>',controls+'<main>')
 .replace("const direto = '__ENTRADA__' === 'curto';","const direto=new URLSearchParams(location.search).get('historia')!=='completa';")
 .replace('function send(message){',`function send(message){
  const links={menu:'/padh-games',livro:'/caderno.html?historia=completa',curto:'/caderno.html',despertar:'/padh-games/batalha-invisivel'};
  if(message.open && Object.hasOwn(links,message.open))location.assign(links[message.open]);`)
 .replace('Use o botão Doutor Poesia para conversar.', 'Para conversar com o Doutor Poesia, abra a versão com Jarvis.')
;
if(!standalone.includes('voz natural do Jarvis')||standalone.includes('__ENTRADA__')) throw Error('Revisar entrada do caderno');
writeFileSync('public/caderno.html',standalone);
