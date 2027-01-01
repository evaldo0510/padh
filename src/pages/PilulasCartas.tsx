import { useState } from "react";
import { vozJarvis } from "../components/jarvis/vozCena";
// Piloto: Pílulas Terapêuticas como jogo de cartas, Doutor Poesia passa a pílula.
// Jornada de 90 dias, uma carta por dia. Textos rascunho para aprovação do Evaldo.
const CARTAS=[
 {dia:1,titulo:"Respirar antes de responder",pilula:"Hoje, antes de responder qualquer coisa, respire fundo três vezes. A calma também é uma resposta.",acao:"Respirei três vezes antes de responder"},
 {dia:2,titulo:"Um passo de cada vez",pilula:"Você não precisa resolver o ano inteiro hoje. Só o próximo passo, com a luz que você tem.",acao:"Dei o próximo passo"},
 {dia:3,titulo:"A cicatriz que vira remédio",pilula:"O que você já atravessou pode virar remédio para outra pessoa. Sua história tem valor.",acao:"Lembrei do que já atravessei"},
];
export default function PilulasCartas(){
 const [virada,setVirada]=useState(false);const [feito,setFeito]=useState(false);const [falando,setFalando]=useState(false);
 const carta=CARTAS[0];
 async function ouvir(){setFalando(true);try{const src=await vozJarvis("Olá, eu sou o Doutor Poesia. Sua pílula de hoje: "+carta.pilula,new AbortController().signal,true);const a=new Audio(src);a.onended=()=>setFalando(false);await a.play()}catch{setFalando(false)}}
 return <main className="fixed inset-0 overflow-y-auto bg-[#170d28] text-[#f2e8d5]"><div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-6 py-10 text-center">
 <p className="text-xs uppercase tracking-[0.35em] text-amber-300">PADH Games · Pílulas Terapêuticas</p>
 <h1 className="mt-2 font-serif text-3xl">Sua carta de hoje</h1>
 <p className="mt-2 text-sm text-[#e8e0f5]">Jornada de 90 dias · Dia {carta.dia} de 90 · O Doutor Poesia passa a pílula</p>
 <button onClick={()=>setVirada(true)} className="mt-8 w-full max-w-xs rounded-[2rem] border border-amber-300/50 bg-[#24143f] p-8 shadow-2xl" style={{minHeight:320}}>
 {!virada?<><img src="/despertar/doutor-poesia.png" alt="Doutor Poesia" className="mx-auto max-h-40 rounded-3xl object-contain"/><p className="mt-4 font-serif text-xl">Toque para virar a carta</p></>
 :<><p className="text-xs uppercase tracking-widest text-amber-300">Pílula do dia {carta.dia}</p><h2 className="mt-2 font-serif text-2xl">{carta.titulo}</h2><p className="mt-4 text-lg leading-relaxed">{carta.pilula}</p></>}
 </button>
 {virada&&<div className="mt-6 flex w-full max-w-xs flex-col gap-3">
 <button onClick={ouvir} className="min-h-[56px] rounded-full bg-[#c9a35d] font-bold text-[#170d28]">{falando?"O Doutor está falando…":"🔊 Ouvir o Doutor Poesia"}</button>
 <button onClick={()=>setFeito(true)} className="min-h-[56px] rounded-full border border-amber-200/60">{feito?"✓ Carta guardada no seu baralho":carta.acao}</button>
 </div>}
 </div></main>
}
