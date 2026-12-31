import {JourneyScope,JourneyStatus} from "../games/journey/JourneyStatus";
import {useJourney} from "../games/journey/useJourney";
import GameJarvisControls from "../components/jarvis/GameJarvisControls";
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from "react";
import {Link} from "react-router-dom";
import {ENCOUNTERS,SCALE,encounter,type EncounterId,type Category} from "../games/batalha-interior/content";
import {createWorld,type Phase,type Nearby,type WorldController,type WorldState,type Vector} from "../games/batalha-interior/scene";
import "../games/batalha-interior/batalha-interior.css";

type VoiceIndex=0|1;
const PHASE:Record<Phase,string>={explore:"Explorar",intro:"Observar",listen:"Escutar",sort:"Compreender",choose:"Escolher",cross:"Experimentar",reflect:"Refletir",practice:"Aplicar",done:"Concluído"};
const ORDERS:Record<EncounterId,readonly number[]>={mensagem:[1,0,2],limites:[2,1,0],feedback:[0,2,1],possibilidades:[1,2,0],decisao:[2,0,1]};
const initialMotion=()=>typeof window!=="undefined"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export default function BatalhaInteriorGame(){return <JourneyScope Room={BatalhaRoom}/>;}
function BatalhaRoom({userId}:{userId:string|null}){
  const journey=useJourney("batalha-interior",userId);
  const progress={completed:journey.completed};
  const proximo=ENCOUNTERS.find(e=>!progress.completed.includes(e.id));
  const [phase,setPhase]=useState<Phase>("explore");
  const [active,setActive]=useState<EncounterId|null>(null);
  const [heard,setHeard]=useState<VoiceIndex[]>([]);
  const [classified,setClassified]=useState(0);
  const [category,setCategory]=useState<Category|null>(null);
  const [choice,setChoice]=useState<number|null>(null);
  const [paused,setPaused]=useState(false);
  const [reducedMotion,setReducedMotion]=useState(initialMotion);
  const [nearby,setNearby]=useState<Nearby>(null);
  const [error,setError]=useState("");
  const [writing,setWriting]=useState("");
  const [showWriting,setShowWriting]=useState(false);
  const [joy,setJoy]=useState<Vector>({x:0,y:0});
  const host=useRef<HTMLDivElement>(null),panel=useRef<HTMLElement>(null),title=useRef<HTMLHeadingElement>(null);
  const controller=useRef<WorldController|null>(null),input=useRef<Vector>({x:0,y:0}),pointer=useRef<number|null>(null);
  const state=useRef<WorldState>({phase,active,heard,classified,choice,completed:progress.completed,paused,reducedMotion});
  const dispatch=useRef<(n:NonNullable<Nearby>)=>void>(()=>{});
  const categoryRef=useRef<Category|null>(null),choiceRef=useRef<number|null>(null);
  const current=active?encounter(active):null;
  const card=current&&classified<3?current.cards[ORDERS[current.id][classified]]:null;
  const canMove=!paused&&["explore","listen","cross"].includes(phase);
  function resetInput(){input.current={x:0,y:0};pointer.current=null;setJoy({x:0,y:0})}
  function go(next:Phase){resetInput();state.current={...state.current,phase:next};setPhase(next);setNearby(null)}
  function clearEncounter(){
    setHeard([]);setClassified(0);setCategory(null);categoryRef.current=null;setChoice(null);choiceRef.current=null;
    setWriting("");setShowWriting(false);
    state.current={...state.current,heard:[],classified:0,choice:null};
  }
  function enter(id:EncounterId,teleport=false){
    if(state.current.phase!=="explore"||state.current.paused)return;
    clearEncounter();if(teleport)controller.current?.travelTo(id);
    setActive(id);state.current={...state.current,active:id};go("intro");
  }
  function hall(){
    clearEncounter();setActive(null);state.current={...state.current,active:null};go("explore");
  }
  function hear(index:VoiceIndex){
    const s=state.current;if(s.phase!=="listen"||s.paused||s.heard.includes(index))return;
    const next=[...s.heard,index];state.current={...s,heard:next};setHeard(next);setNearby(null);
  }
  function classify(value:Category){
    if(state.current.phase!=="sort"||state.current.paused||categoryRef.current!==null||state.current.classified>=3)return;
    categoryRef.current=value;setCategory(value);
  }
  function nextCard(){
    const s=state.current;if(s.phase!=="sort"||s.paused||categoryRef.current===null||s.classified>=3)return;
    const next=s.classified+1;state.current={...s,classified:next};setClassified(next);categoryRef.current=null;setCategory(null);
    if(next===3)go("choose")
  }
  function choose(index:number){
    if(state.current.phase!=="choose"||state.current.paused||index<0||index>2||choiceRef.current!==null)return;
    choiceRef.current=index;state.current={...state.current,choice:index};setChoice(index)
  }
  function confirmChoice(){
    if(state.current.phase!=="choose"||state.current.paused||choiceRef.current===null)return;go("cross")
  }
  function cross(){
    if(state.current.phase!=="cross"||state.current.paused)return;go("reflect")
  }
  function togglePause(){
    resetInput();const next=!state.current.paused;state.current={...state.current,paused:next};setPaused(next)
  }
  function finish(){
    const s=state.current;if(s.phase!=="practice"||s.paused||!s.active)return;
    const next=journey.complete(s.active);
    state.current={...s,completed:next};
    setWriting("");setShowWriting(false);go("done");
  }
  useEffect(()=>{state.current={phase,active,heard,classified,choice,completed:progress.completed,paused,reducedMotion}},[phase,active,heard,classified,choice,progress.completed,paused,reducedMotion]);
  useEffect(()=>{dispatch.current=n=>{const s=state.current;if(s.paused)return;if(n.kind==="encounter"){enter(n.id);return}if(n.id!==s.active)return;if(n.kind==="voice")hear(n.index);if(n.kind==="step")cross()}});
  useEffect(()=>{
    if(!host.current)return;let instance:WorldController|null=null;
    try{instance=createWorld(host.current,{getState:()=>state.current,getInput:()=>input.current,onResetInput:resetInput,onNearby:setNearby,onInteract:n=>dispatch.current(n),onError:setError});controller.current=instance;}
    catch(e){console.warn("Batalha Interior: WebGL indisponível",e);setError("Não foi possível iniciar o cenário 3D. Você pode realizar todos os encontros pelos botões.");}
    return()=>{instance?.dispose();controller.current=null};
  },[]);
  useEffect(()=>{const mq=window.matchMedia("(prefers-reduced-motion: reduce)");const onChange=()=>setReducedMotion(mq.matches);mq.addEventListener("change",onChange);return()=>mq.removeEventListener("change",onChange)},[]);
  useEffect(()=>{if(phase!=="explore"){title.current?.focus({preventScroll:true});panel.current?.scrollIntoView({block:"nearest",behavior:"instant" as ScrollBehavior})}},[phase]);
  useEffect(()=>{function esc(e:KeyboardEvent){if(e.key==="Escape"&&!e.repeat){e.preventDefault();togglePause()}}window.addEventListener("keydown",esc);return()=>window.removeEventListener("keydown",esc)},[]);
  function joystick(e:ReactPointerEvent<HTMLDivElement>){
    if(!canMove||pointer.current!==e.pointerId)return;
    const r=e.currentTarget.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const norm=Math.max(1,Math.hypot(x,y));x/=norm;y/=norm;input.current={x,y};setJoy({x,y});
  }
  function endPointer(e:ReactPointerEvent<HTMLDivElement>){if(pointer.current!==e.pointerId)return;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);resetInput()}
  const marker=nearby?(nearby.kind==="encounter"?"Entrar: "+encounter(nearby.id).title:nearby.kind==="voice"?"Escutar voz "+(nearby.index+1):"Dar o próximo passo"):null;
  const currentChoice=current&&choice!==null?current.choices[choice]:null;
  const jarvisText = !current ? "Duas vozes não precisam ser inimigas. Conheça um dilema fictício, organize informações e experimente escolhas em seu próprio ritmo." :
    phase === "intro" ? [current.title,current.objective,current.scene,current.poem].join("\n") :
    phase === "listen" ? ["Descubra a necessidade que cada voz expressa.", ...current.voices.map((v,i)=>heard.includes(i as VoiceIndex)?[v.title,v.quote,v.need].join(". "):v.title)].join("\n") :
    phase === "sort" && card ? ["Separe uma observação, uma interpretação e algo importante ao personagem.",card.text,...SCALE.map(c=>c.label+". "+c.explanation)].join("\n") :
    phase === "choose" ? ["Escolha uma resposta possível.",...current.choices.map(c=>c.title+". "+c.action)].join("\n") :
    phase === "cross" ? "A ponte da escolha representa os passos de aprendizagem." :
    phase === "reflect" ? current.reflection : phase === "practice" ? current.practice : "Você concluiu este encontro de aprendizagem.";

  return <main className="bi-game">
    <div className="bi-container">
      <nav className="bi-top" aria-label="Navegação da sala">
        <Link className="bi-back" to="/padh-games">← Laboratório Cerebral</Link>
        <div className="bi-tools"><button type="button" className="bi-small" aria-pressed={reducedMotion} onClick={()=>setReducedMotion(v=>!v)}>{reducedMotion?"Movimento reduzido":"Reduzir movimento"}</button>
          <button type="button" className="bi-small" aria-pressed={paused} onClick={togglePause}>{paused?"Retomar":"Pausar"}</button></div>
      </nav>
      <header className="bi-header">
        <div><p className="bi-eyebrow">PADH Games · Batalha Interior</p><h1>O Conflito das Escolhas</h1><p>Escute as duas vozes. Reúna informações. Construa uma decisão possível.</p></div>
        <div className="bi-progress" aria-label="Encontros concluídos"><strong>{progress.completed.length}<span> / 5</span></strong><span>encontros concluídos</span>
          <div className="bi-segments">{ENCOUNTERS.map(e=><i title={e.title} key={e.id} style={{background:progress.completed.includes(e.id)?e.color:undefined}}/>)}</div></div>
      </header>
      <JourneyStatus {...journey}/>
      {phase==="explore"&&!paused&&proximo&&<button type="button" className="bi-button" onClick={()=>enter(proximo.id,true)}>Continuar: {proximo.title}</button>}
      <div className="bi-main-grid">
        <section className="bi-world" aria-label="Cenário tridimensional da Batalha Interior">
          <div className="bi-world-top"><span>✦ {PHASE[phase]}</span><span>{current?.title??"Salão das perspectivas"}</span></div>
          <div className="bi-canvas" ref={host}/>
          {error?<div className="bi-unavailable" role="status">{error}</div>:<>
            <div className="bi-controls-hint">Setas / WASD · E interagir</div>
            {canMove&&<div className="bi-joystick" role="presentation" aria-hidden="true"
              onPointerDown={e=>{if(pointer.current!==null)return;pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);joystick(e)}}
              onPointerMove={joystick} onPointerUp={endPointer} onPointerCancel={endPointer} onLostPointerCapture={endPointer}>
              <div className="bi-thumb" style={{transform:"translate("+joy.x*26+"px,"+joy.y*26+"px)"}}/>
            </div>}
          </>}
          {canMove&&nearby&&marker&&<button className="bi-near" type="button" onClick={()=>dispatch.current(nearby)}>{marker}</button>}
          {paused&&<div className="bi-pause"><strong>Experiência pausada</strong><button className="bi-button" type="button" onClick={togglePause}>Continuar</button><Link className="bi-back" to="/padh-games">Voltar ao laboratório</Link></div>}
        </section>
        <aside className="bi-map">
          <h2>Mapa dos encontros</h2><p>{phase==="explore"?"Caminhe até um arco ou abra um encontro pelo mapa.":"Finalize ou volte ao salão para abrir outro encontro."}</p>
          <ol>{ENCOUNTERS.map((e,i)=><li key={e.id}><button type="button" disabled={phase!=="explore"||paused} onClick={()=>enter(e.id,true)} style={{"--bi-accent":e.color} as CSSProperties} className={"bi-map-item"+(active===e.id?" is-active":"")}>
            <span className="bi-index">{progress.completed.includes(e.id)?"✓":String(i+1).padStart(2,"0")}</span><span><strong>{e.title}</strong><small>{e.dimension}</small></span><span className="bi-indicator" aria-label={progress.completed.includes(e.id)?"Concluído":"Não concluído"}>{progress.completed.includes(e.id)?"✦":"›"}</span>
          </button></li>)}</ol>
          <div className="bi-map-note"><div className="bi-orbs" aria-hidden="true"><i/><i/></div><p>As duas luzes representam perspectivas que podem coexistir. A ponte representa os passos de aprendizagem — não um resultado psicológico.</p></div>
        </aside>
      </div>
      <GameJarvisControls paused={paused} context={{game:"batalha-interior",route:"/padh-games/batalha-interior",roomId:current?.id??"hall",roomTitle:current?.title??"Salão das perspectivas",stage:phase,stageTitle:PHASE[phase],text:jarvisText}}/>
      <section className="bi-experience" ref={panel} aria-label="Experiência" style={{"--bi-accent":current?.color??"#f0cf78"} as CSSProperties}>
        {phase==="explore"&&<><div className="bi-message"><p className="bi-eyebrow">Doutor Poesia</p><h2>Duas vozes não precisam ser inimigas.</h2><p>Em cada encontro, conheça um dilema fictício. Você pode ouvir, organizar informações e experimentar escolhas em seu próprio ritmo. Não há pontuação emocional nem vencedores.</p></div>
          {progress.completed.length===5&&<div className="bi-all-done"><h3>✦ As cinco pontes foram exploradas</h3><p>Você concluiu os encontros de aprendizagem: clareza, cuidado, perspectiva, possibilidade e autonomia. Pode refazer qualquer atividade.</p><Link to="/padh-games" className="bi-button">Retornar ao Mapa Cerebral</Link></div>}</>}
        {current&&phase!=="explore"&&<>
          <div className="bi-panel-head"><div><p className="bi-eyebrow">{PHASE[phase]} · {current.dimension}</p><h2 tabIndex={-1} ref={title}>{phase==="intro"?current.title:phase==="listen"?"Ouvir os dois lados":phase==="sort"?"Organizar as informações":phase==="choose"?"Escolher uma resposta possível":phase==="cross"?"A ponte da escolha":phase==="reflect"?"Uma pausa para perceber":phase==="practice"?"Da experiência à prática":"✦ "+current.token}</h2></div><button className="bi-small" type="button" disabled={paused} onClick={hall}>Voltar ao salão</button></div>
          <fieldset className="bi-fieldset" disabled={paused}>
            {phase==="intro"&&<><p className="bi-objective"><strong>Objetivo:</strong> {current.objective}</p><p>{current.scene}</p><blockquote>{current.poem}</blockquote><button type="button" className="bi-button" onClick={()=>go("listen")}>Escutar as perspectivas</button></>}
            {phase==="listen"&&<>
              <p>Aproxime-se das duas luzes no cenário ou use os botões. Descubra a necessidade que cada voz expressa.</p>
              <div className="bi-voices">{current.voices.map((v,i)=><div key={v.title} className={"bi-voice voice-"+i}>
                <p className="bi-eyebrow">Perspectiva {i+1}</p><h3>{v.title}</h3>
                {heard.includes(i as VoiceIndex)?<div role="status"><p>“{v.quote}”</p><strong>{v.need}</strong></div>:<button type="button" className="bi-small" onClick={()=>hear(i as VoiceIndex)}>Escutar voz {i+1}</button>}
              </div>)}</div>
              <p aria-live="polite">{heard.length} de 2 perspectivas ouvidas</p>
              <button type="button" className="bi-button" disabled={heard.length!==2} onClick={()=>go("sort")}>Compreender as informações</button>
            </>}
            {phase==="sort"&&card&&<>
              <p className="bi-eyebrow">Fragmento {classified+1} de 3</p><p>Separe uma observação, uma interpretação e algo importante ao personagem.</p>
              <div className="bi-card-text">{card.text}</div>
              <div className="bi-options">{SCALE.map(c=><button key={c.id} className={"bi-option"+(category===c.id?" is-selected":"")} type="button" disabled={category!==null} aria-pressed={category===c.id} onClick={()=>classify(c.id)}>
                <strong>{c.label}</strong><small>{c.explanation}</small></button>)}</div>
              {category!==null&&<div className="bi-feedback" role="status"><strong>Categoria: {SCALE.find(c=>c.id===card.category)?.label}</strong><p>{card.explanation}</p>
                <p>{category===card.category?"Você identificou a função da informação neste cenário.":"Essa distinção pode ser revista. Leia a explicação e experimente novamente se desejar."}</p>
                <div className="bi-actions"><button className="bi-small" type="button" onClick={()=>{categoryRef.current=null;setCategory(null)}}>Rever classificação</button><button className="bi-button" type="button" onClick={nextCard}>{classified===2?"Conhecer as escolhas":"Próximo fragmento"}</button></div>
              </div>}
            </>}
            {phase==="choose"&&<>
              <p>As alternativas abaixo podem fazer sentido em contextos diferentes. Escolha uma para conhecer uma consequência narrativa possível. Não há resposta obrigatória.</p>
              <div className="bi-options">{current.choices.map((c,i)=><button type="button" key={c.title} disabled={choice!==null} className={"bi-option"+(choice===i?" is-selected":"")} aria-pressed={choice===i} onClick={()=>choose(i)}><strong>{c.title}</strong><small>{c.action}</small></button>)}</div>
              {currentChoice&&<div role="status" className="bi-feedback"><h3>Possível consequência</h3><p>{currentChoice.outcome}</p><small>{currentChoice.consideration}</small>
                <div className="bi-actions"><button className="bi-small" type="button" onClick={()=>{choiceRef.current=null;setChoice(null);state.current={...state.current,choice:null}}}>Experimentar outra resposta</button><button className="bi-button" type="button" onClick={confirmChoice}>Acender a ponte</button></div></div>}
            </>}
            {phase==="cross"&&currentChoice&&<>
              <p className="bi-poetic-question">“{currentChoice.title}”</p><p>{currentChoice.action}</p><div className="bi-bridge-progress" aria-label="Cinco passos de aprendizagem concluídos">{[0,1,2,3,4].map(i=><i key={i}/>)}</div>
              <p>A ponte se acendeu. Caminhe até o cristal do próximo passo e interaja ou use o comando acessível abaixo. As duas luzes permanecem acesas.</p>
              <button className="bi-button" type="button" onClick={cross}>Dar o próximo passo pelo mapa</button>
            </>}
            {phase==="reflect"&&<>
              <blockquote>{current.poem}</blockquote><p className="bi-poetic-question">{current.reflection}</p><p>Responda mentalmente, use um exemplo fictício ou pule. Não precisa compartilhar experiências íntimas.</p>
              {!showWriting?<button className="bi-small" type="button" onClick={()=>setShowWriting(true)}>Escrever nesta tela (opcional)</button>:<label className="bi-writing">Texto temporário — não será salvo nem enviado<textarea rows={3} maxLength={1200} value={writing} onChange={e=>setWriting(e.target.value)} placeholder="Se desejar, escreva..."/><button className="bi-small" type="button" onClick={()=>{setWriting("");setShowWriting(false)}}>Descartar texto</button></label>}
              <button className="bi-button" type="button" onClick={()=>{setWriting("");setShowWriting(false);go("practice")}}>Seguir sem registrar</button>
            </>}
            {phase==="practice"&&<><p className="bi-poetic-question">{current.practice}</p><p>Convite voluntário. Você pode concluir sem realizar a prática e retomá-la depois.</p><button className="bi-button" type="button" onClick={finish}>Concluir encontro</button></>}
            {phase==="done"&&<><p>Você ouviu duas perspectivas, organizou informações e explorou uma escolha. O símbolo {current.token.toLowerCase()} marca a atividade concluída, não um nível de saúde mental.</p><p className="bi-save" role="status">{journey.status==="local"?"Progresso salvo neste navegador.":journey.status==="synced"?"Atividade registrada na conta.":journey.status==="memory"?"Atividade concluída nesta sessão.":"Atividade concluída. Consulte o estado de sincronização acima."}</p><div className="bi-actions"><button className="bi-button" type="button" onClick={hall}>Explorar outro encontro</button><Link className="bi-small" to="/padh-games">Retornar ao laboratório</Link></div></>}
          </fieldset>
        </>}
      </section>
      <footer className="bi-footer">
        <details><summary>Sobre conteúdo e privacidade</summary><p>Encontros fictícios e versos novos propostos para a adaptação lúdica da Batalha Interior. Não são citações de Evaldo nem uma estrutura oficial de livro. As cinco dimensões correspondem ao Mapa Cerebral.</p><p>Somente os identificadores dos encontros concluídos são salvos. Com conta, o progresso é sincronizado privadamente; sem conta, permanece no navegador. Classificações, escolhas e reflexões não são enviadas nem armazenadas.</p></details>
        <p>PADH — Poesia Aplicada ao Desenvolvimento Humano · PCH — Poesia Cognitiva Hipnótica. Experiência educativa e reflexiva. Não oferece diagnóstico, não promete cura e não substitui acompanhamento profissional.</p>
      </footer>
    </div>
  </main>
}
