import {JourneyScope,JourneyStatus} from "../games/journey/JourneyStatus";
import {useJourney} from "../games/journey/useJourney";
import GameJarvisControls from "../components/jarvis/GameJarvisControls";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { PRISONS, DIMENSIONS, PRISON_SOURCE, getPrison, type PrisonId } from "../games/prisao-interior/content";
import { createWorld, type Nearby, type Vector, type WorldController, type WorldState } from "../games/prisao-interior/scene";
import "../games/prisao-interior/prisao-interior.css";

type ClueIndex = 0 | 1;
type Phase = WorldState["phase"];
const STEPS: Record<Phase,string> = {explore:"Exploração",dialogue:"Encontro",clues:"Investigação",challenge:"Decisão",reflect:"Reflexão",practice:"Prática",finish:"Conclusão"};
function initialMotion(){return typeof window!=="undefined"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}

export default function PrisaoInteriorGame(){return <JourneyScope Room={PrisaoRoom}/>;}
function PrisaoRoom({userId}:{userId:string|null}){
  const journey=useJourney("prisao-interior",userId);
  const progress={completed:journey.completed};
  const proximo=PRISONS.find(p=>!progress.completed.includes(p.id));
  const [phase,setPhase]=useState<Phase>("explore");
  const [active,setActive]=useState<PrisonId|null>(null);
  const [collected,setCollected]=useState<ClueIndex[]>([]);
  const [round,setRound]=useState(0);
  const [answered,setAnswered]=useState<number|null>(null);
  const [paused,setPaused]=useState(false);
  const [reducedMotion,setReducedMotion]=useState(initialMotion);
  const [nearby,setNearby]=useState<Nearby>(null);
  const [error,setError]=useState("");
  const [writing,setWriting]=useState("");
  const [showWriting,setShowWriting]=useState(false);
  const [joy,setJoy]=useState<Vector>({x:0,y:0});
  const input=useRef<Vector>({x:0,y:0});
  const host=useRef<HTMLDivElement>(null);
  const controller=useRef<WorldController|null>(null);
  const panel=useRef<HTMLElement>(null);
  const joyPointer=useRef<number|null>(null);
  const state=useRef<WorldState>({phase,active,completed:progress.completed,collected,paused,reducedMotion});
  const interact=useRef<(value:NonNullable<Nearby>)=>void>(()=>{});
  const answeringRef=useRef(false);
  const titleRef=useRef<HTMLHeadingElement>(null);

  const current=active?getPrison(active):null;
  const canMove=!paused&&(phase==="explore"||phase==="clues");
  function resetInput(){
    input.current={x:0,y:0};joyPointer.current=null;setJoy({x:0,y:0});
  }
  function go(next:Phase){
    resetInput();state.current={...state.current,phase:next};setPhase(next);
  }
  function enter(id:PrisonId,travel=false){
    if(state.current.phase!=="explore"||state.current.paused)return;
    if(travel)controller.current?.travelTo(id);
    setActive(id);setCollected([]);setRound(0);setAnswered(null);answeringRef.current=false;
    setWriting("");setShowWriting(false);setNearby(null);
    state.current={...state.current,active:id,collected:[]};go("dialogue");
  }
  function collect(index:ClueIndex){
    const s=state.current;
    if(s.phase!=="clues"||s.paused||s.collected.includes(index))return;
    const next=[...s.collected,index] as ClueIndex[];
    state.current={...s,collected:next};setCollected(next);setNearby(null);
  }
  function backToHall(){
    answeringRef.current=false;
    setActive(null);setCollected([]);setWriting("");setShowWriting(false);setAnswered(null);setNearby(null);
    state.current={...state.current,active:null,collected:[]};go("explore");
  }
  function pause(){
    resetInput();state.current={...state.current,paused:!state.current.paused};setPaused(state.current.paused);
  }
  function finish(){
    if(state.current.phase!=="practice"||!state.current.active)return;
    const next=journey.complete(state.current.active);
    state.current={...state.current,completed:next};
    setWriting("");setShowWriting(false);go("finish");
  }
  useEffect(()=>{
    state.current={phase,active,completed:progress.completed,collected,paused,reducedMotion};
  },[phase,active,progress.completed,collected,paused,reducedMotion]);
  useEffect(()=>{interact.current=value=>{
    const s=state.current;
    if(value.kind==="portal"&&s.phase==="explore")enter(value.id);
    if(value.kind==="clue"&&s.phase==="clues"&&s.active===value.id)collect(value.index);
  };});
  useEffect(()=>{
    if(!host.current)return;
    let instance:WorldController|null=null;
    try{
      instance=createWorld(host.current,{getState:()=>state.current,getInput:()=>input.current,onResetInput:resetInput,onNearby:setNearby,onInteract:n=>interact.current(n),onError:setError});
      controller.current=instance;
    }catch(e){console.warn("PADH Games: 3D indisponível",e);setError("Não foi possível iniciar o cenário 3D. Todas as experiências continuam disponíveis pelos botões.");}
    return()=>{instance?.dispose();controller.current=null;};
  },[]);
  useEffect(()=>{
    const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>setReducedMotion(mq.matches);
    mq.addEventListener("change",update);
    return()=>mq.removeEventListener("change",update);
  },[]);
  useEffect(()=>{
    if(phase!=="explore"){titleRef.current?.focus({preventScroll:true});
      panel.current?.scrollIntoView({block:"nearest",behavior:"instant" as ScrollBehavior});}
  },[phase]);
  useEffect(()=>{
    function onEscape(e:KeyboardEvent){
      if(e.key==="Escape"&&!e.repeat){e.preventDefault();resetInput();state.current={...state.current,paused:!state.current.paused};setPaused(state.current.paused);}
    }
    window.addEventListener("keydown",onEscape);
    return()=>window.removeEventListener("keydown",onEscape);
  },[]);
  function joystick(e:ReactPointerEvent<HTMLDivElement>){
    if(!canMove||joyPointer.current!==e.pointerId)return;
    const r=e.currentTarget.getBoundingClientRect();
    let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);
    const m=Math.max(1,Math.hypot(x,y));x/=m;y/=m;
    input.current={x,y};setJoy({x,y});
  }
  function endPointer(e:ReactPointerEvent<HTMLDivElement>){
    if(joyPointer.current!==e.pointerId)return;
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
    resetInput();
  }
  function choose(index:number){
    if(!current||phase!=="challenge"||paused||answeringRef.current)return;
    answeringRef.current=true;setAnswered(index);
  }
  function nextRound(){
    if(!current||answered===null||paused)return;
    if(round+1>=current.rounds.length){go("reflect");return}
    setRound(n=>n+1);setAnswered(null);answeringRef.current=false;
  }
  const classButton="pi-button";
  const nearbyPrison=nearby?getPrison(nearby.id):null;
  const currentRound=current?.rounds[round];
  // Explicitly select only public, currently visible stage content.
  // Never include writing, answers, hidden feedback, progress or account data.
  const jarvisText = !current ? "As câmaras representam situações simbólicas. Você pode explorá-las em qualquer ordem, refazer atividades ou sair quando desejar." :
    phase === "dialogue" ? [current.person, current.objective, current.scene, current.verse].join("\n") :
    phase === "clues" ? ["Revele os fragmentos para conhecer informações para a próxima decisão.", ...collected.map(i=>current.clues[i])].join("\n") :
    phase === "challenge" && currentRound ? [currentRound.prompt, ...currentRound.options.map(o=>o.text)].join("\n") :
    phase === "reflect" ? current.reflection :
    phase === "practice" ? current.practice :
    "Esta chave marca a conclusão da atividade.";

  return <main className="pi-game">
    <div className="pi-container">
      <nav className="pi-top" aria-label="Navegação da sala">
        <Link className="pi-back" to="/padh-games">← Laboratório Cerebral</Link>
        <div className="pi-tools">
          <button type="button" className="pi-small" aria-pressed={reducedMotion} onClick={()=>setReducedMotion(v=>!v)}>{reducedMotion?"Movimento reduzido":"Reduzir movimento"}</button>
          <button type="button" className="pi-small" onClick={pause} aria-pressed={paused}>{paused?"Retomar":"Pausar"}</button>
        </div>
      </nav>
      <header className="pi-header">
        <div><p className="pi-eyebrow">PADH Games · Prisão Interior</p><h1>A Jornada da Liberdade</h1>
        <p>Sete câmaras. Sete perspectivas. Explore, encontre pistas e experimente escolhas com o Doutor Poesia.</p></div>
        <div className="pi-progress" aria-label="Experiências concluídas">
          <strong>{progress.completed.length}<span> / 7</span></strong>
          <span>experiências concluídas</span>
          <div className="pi-segments">{PRISONS.map(p=><i key={p.id} title={p.title} className={progress.completed.includes(p.id)?"is-lit":""} style={{background:progress.completed.includes(p.id)?p.color:undefined}}/>)}</div>
        </div>
      </header>
      <JourneyStatus {...journey}/>
      {phase==="explore"&&!paused&&proximo&&<button type="button" className="pi-button" onClick={()=>enter(proximo.id,true)}>Continuar: {proximo.title}</button>}
      <div className="pi-main-grid">
        <section className="pi-world" aria-label="Exploração do cenário">
          <div className="pi-world-top"><span>✦ {STEPS[phase]}</span><span>{current?.title??"Salão das sete prisões"}</span></div>
          <div className="pi-canvas" ref={host}/>
          {error?<div className="pi-unavailable" role="status">{error}</div>:<>
            <div className="pi-controls-hint">Setas / WASD · E interagir</div>
            {canMove&&<div className="pi-joystick" role="presentation" aria-hidden="true"
              onPointerDown={e=>{if(joyPointer.current!==null)return;joyPointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);joystick(e)}}
              onPointerMove={joystick} onPointerUp={endPointer} onPointerCancel={endPointer}
              onLostPointerCapture={endPointer}>
              <div className="pi-thumb" style={{transform:"translate("+joy.x*26+"px,"+joy.y*26+"px)"}}/>
            </div>}
          </>}
          {!paused&&nearby&&nearbyPrison&&canMove&&<button type="button" className="pi-near" onClick={()=>interact.current(nearby)}>{nearby.kind==="portal"?"Entrar em "+nearbyPrison.title:"Recolher pista "+(nearby.index+1)}</button>}
          {paused&&<div className="pi-pause" role="status"><strong>Experiência pausada</strong><button className={classButton} type="button" onClick={pause}>Continuar</button><Link className="pi-back" to="/padh-games">Voltar ao laboratório</Link></div>}
        </section>
        <aside className="pi-map">
          <h2>Mapa das câmaras</h2>
          <p>{phase==="explore"?"Aproxime-se de uma porta ou escolha uma câmara no mapa.":"Conclua ou volte ao salão antes de explorar outra câmara."}</p>
          <ol>{PRISONS.map((p,i)=>{
            const done=progress.completed.includes(p.id);
            return <li key={p.id}><button type="button" disabled={phase!=="explore"||paused} className={"pi-map-item"+(active===p.id?" is-active":"")} onClick={()=>enter(p.id,true)} style={{"--pi-accent":p.color} as React.CSSProperties}>
              <span className="pi-index">{done?"✓":String(i+1).padStart(2,"0")}</span><span><strong>{p.title}</strong><small>{p.symbol}</small></span><span className="pi-indicator" aria-label={done?"Concluída":"Não concluída"}>{done?"✦":"›"}</span>
            </button></li>
          })}</ol>
          <p className="pi-caption">As portas acesas indicam atividades concluídas, não uma avaliação da sua saúde ou personalidade.</p>
        </aside>
      </div>

      <GameJarvisControls paused={paused} context={{game:"prisao-interior",route:"/padh-games/prisao-interior",roomId:current?.id??"hall",roomTitle:current?.title??"Salão das sete prisões",stage:phase,stageTitle:STEPS[phase],text:jarvisText}}/>
      <section ref={panel} className="pi-experience" aria-label="Experiência" style={{"--pi-accent":current?.color??"#f4d26f"} as React.CSSProperties}>
        {phase==="explore"&&<>
          <div className="pi-message"><p className="pi-eyebrow">Doutor Poesia</p><h2>O caminho começa pela observação.</h2>
          <p>As câmaras representam situações simbólicas. Você pode explorá-las em qualquer ordem, refazer atividades ou sair quando desejar.</p></div>
          {progress.completed.length===7&&<div className="pi-all-done"><h3>✦ As sete câmaras foram exploradas</h3><p>Você concluiu as experiências e reuniu sete chaves simbólicas de aprendizagem. As descobertas podem servir como convite à prática cotidiana.</p>
            <Link to="/padh-games" className={classButton}>Retornar ao Mapa Cerebral</Link></div>}
        </>}
        {current&&phase!=="explore"&&<>
          <div className="pi-panel-head"><div><p className="pi-eyebrow">{STEPS[phase]} · {current.title}</p>
            <h2 tabIndex={-1} ref={titleRef}>{phase==="dialogue"?current.person:phase==="clues"?"Encontre os dois fragmentos":phase==="challenge"?"Escolha e observe":phase==="reflect"?"Uma pausa para refletir":phase==="practice"?"Uma prática possível":"✦ "+current.key}</h2></div>
            <button type="button" className="pi-small" onClick={backToHall} disabled={paused}>Voltar ao salão</button></div>
          <fieldset disabled={paused} className="pi-fieldset">
            {phase==="dialogue"&&<>
              <p className="pi-dimensions">{current.dimensions.map(d=>DIMENSIONS[d]).join(" · ")}</p>
              <p className="pi-objective"><strong>Objetivo:</strong> {current.objective}</p>
              <p>{current.scene}</p><blockquote>{current.verse}</blockquote>
              <button className={classButton} type="button" onClick={()=>go("clues")}>Investigar os fragmentos</button>
            </>}
            {phase==="clues"&&<>
              <p>Toque nas pistas quando estiver perto delas ou use os botões abaixo. Cada fragmento revela uma informação para a próxima decisão.</p>
              <div className="pi-clues">{([0,1] as const).map(i=><div className="pi-clue" key={i}>
                <span className="pi-eyebrow">Fragmento {i+1}</span>
                {collected.includes(i)?<p role="status">{current.clues[i]}</p>:<button type="button" className="pi-small" onClick={()=>collect(i)}>Revelar pista {i+1}</button>}
              </div>)}</div>
              <p aria-live="polite">{collected.length} de 2 fragmentos reunidos</p>
              <button type="button" className={classButton} disabled={collected.length!==2} onClick={()=>go("challenge")}>Decidir com as pistas</button>
            </>}
            {phase==="challenge"&&currentRound&&<>
              <p className="pi-eyebrow">Situação {round+1} de {current.rounds.length}</p>
              <details><summary>Consultar os fragmentos</summary><ul>{current.clues.map(c=><li key={c}>{c}</li>)}</ul></details>
              <h3>{currentRound.prompt}</h3>
              <div className="pi-options">{currentRound.options.map((o,i)=><button className={"pi-option"+(answered===i?" is-selected":"")} key={o.text} type="button" aria-pressed={answered===i} disabled={answered!==null} onClick={()=>choose(i)}>{o.text}</button>)}</div>
              {answered!==null&&<div className="pi-feedback" role="status"><p>{currentRound.options[answered].feedback}</p>
                {!currentRound.options[answered].supported&&<p><strong>Outra possibilidade:</strong> {currentRound.options.find(o=>o.supported)?.text}</p>}
                <small>Este retorno avalia o raciocínio no cenário fictício; não avalia você.</small>
                <div><button className="pi-small" type="button" onClick={()=>{setAnswered(null);answeringRef.current=false}}>Experimentar outra escolha</button>
                <button className={classButton} type="button" onClick={nextRound}>{round+1===current.rounds.length?"Ir à reflexão":"Próxima situação"}</button></div></div>}
            </>}
            {phase==="reflect"&&<>
              <p className="pi-poetic-question">{current.reflection}</p>
              <p>Use um exemplo fictício ou apenas pense. Não é preciso compartilhar lembranças íntimas.</p>
              {!showWriting?<button className="pi-small" type="button" onClick={()=>setShowWriting(true)}>Escrever nesta tela (opcional)</button>:<label className="pi-writing">Reflexão temporária — não será salva nem enviada
                <textarea maxLength={1200} rows={4} value={writing} onChange={e=>setWriting(e.target.value)} placeholder="Se quiser, escreva algumas palavras..."/>
                <button type="button" className="pi-small" onClick={()=>{setWriting("");setShowWriting(false)}}>Descartar texto</button>
              </label>}
              <div className="pi-actions"><button type="button" className={classButton} onClick={()=>{setWriting("");go("practice")}}>Seguir sem registrar</button></div>
            </>}
            {phase==="practice"&&<>
              <p className="pi-poetic-question">{current.practice}</p><p>É um convite voluntário, não uma obrigação. Concluir a câmara não significa que a prática foi realizada.</p>
              <button type="button" className={classButton} onClick={finish}>Concluir experiência</button>
            </>}
            {phase==="finish"&&<>
              <p>Você explorou {current.title}, reuniu informações, analisou respostas e conheceu uma prática. Esta chave marca a conclusão da atividade.</p>
              <p role="status" className="pi-save">{journey.status==="local"?"Progresso salvo neste navegador.":journey.status==="synced"?"Atividade registrada na conta.":journey.status==="memory"?"Atividade concluída nesta sessão.":"Atividade concluída. Consulte o estado de sincronização acima."}</p>
              <div className="pi-actions"><button type="button" className={classButton} onClick={backToHall}>Explorar outra câmara</button><Link to="/padh-games" className="pi-small">Retornar ao laboratório</Link></div>
            </>}
          </fieldset>
        </>}
      </section>
      <footer className="pi-footer">
        <details><summary>Origem dos conteúdos e privacidade</summary>
          <p>{PRISON_SOURCE} Nomes, personagens e símbolos foram mantidos. Diálogos, atividades e versos são adaptações propostas para o jogo, não transcrições nem citações atribuídas ao autor.</p>
          <p>Somente os identificadores das experiências concluídas são salvos. Com conta, o progresso é sincronizado privadamente; sem conta, permanece no navegador. Não são salvas respostas, reflexões escritas nem informações clínicas. Em aparelhos compartilhados, use a sua conta e saia ao terminar.</p>
        </details>
        <p>PADH — Poesia Aplicada ao Desenvolvimento Humano · PCH — Poesia Cognitiva Hipnótica. Experiência educativa e reflexiva; não oferece diagnóstico, não promete cura e não substitui acompanhamento profissional.</p>
      </footer>
    </div>
  </main>
}
