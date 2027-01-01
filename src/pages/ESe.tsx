import { escolherVoz, prefereAparelho } from "../components/jarvis/vozCena";
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import GameJarvisControls from '../components/jarvis/GameJarvisControls';
import { invokeGameAction, useGameJarvis } from '../components/jarvis/gameBridge';
import roteiro from './folha.html?raw';

const route = '/padh-games/e-se';
const destinos = {
  curto: route, livro: route + '?historia=completa',
  despertar: '/padh-games/batalha-invisivel', menu: '/padh-games'
};
type Cena = { id: string; title: string; text: string; paused: boolean };

export default function ESe(){
  const [params] = useSearchParams();
  const livro = params.get('historia') === 'completa';
  return <Historia key={livro ? 'livro' : 'curto'} livro={livro}/>;
}

function Historia({livro}:{livro:boolean}){
  const frame = useRef<HTMLIFrameElement>(null);
  const [cena,setCena] = useState<Cena | null>(null);
  const [painel,abrir] = useState(false);
  const {status} = useGameJarvis();
  const {pathname} = useLocation();
  const navigate = useNavigate();
  useEffect(()=>{
    function receive(event:MessageEvent){
      if(event.origin!==window.location.origin || event.source!==frame.current?.contentWindow) return;
      const d=event.data;
      if(d?.channel!=='padh-folha-v1') return;
      if(typeof d.open==='string' && Object.prototype.hasOwnProperty.call(destinos,d.open)){
        navigate(destinos[d.open as keyof typeof destinos]);return;
      }
      if(typeof d.id!=='string'|| !/^[a-zA-Z_]{1,50}$/.test(d.id) ||
        typeof d.title!=='string'||d.title.length>100||typeof d.text!=='string'||
        d.text.length>2000||typeof d.paused!=='boolean')return;
      setCena({id:d.id,title:d.title,text:d.text,paused:d.paused});
    }
    window.addEventListener('message',receive);
    frame.current?.contentWindow?.postMessage('padh-folha-sync',window.location.origin);
    return ()=>window.removeEventListener('message',receive);
  },[navigate]);
  const [device,setDevice]=useState(prefereAparelho);
  useEffect(()=>{setDevice(prefereAparelho())},[status]);
  const tocando=['speaking','thinking','listening'].includes(status);
  return <main className="fixed inset-0 flex flex-col bg-[#130f20] text-[#fff1d8]">
    <nav className="flex shrink-0 flex-wrap items-center justify-between gap-x-2 border-b border-amber-200/20 px-2 text-[13px] sm:text-sm" aria-label="Jornada">
      <Link className="py-3" to="/padh-games">← Jornadas</Link>
      <select aria-label="Voz de leitura" className="min-h-11 max-w-[30vw] bg-[#130f20] text-amber-100" value={device?'local':'jarvis'} onChange={e=>{
        invokeGameAction("stop");
        const local=e.currentTarget.value==='local';
        escolherVoz(local);setDevice(local);
      }}><option value="jarvis">Jarvis</option><option value="local">Aparelho</option></select>
      <button type="button" className="min-h-11 text-amber-200" disabled={!cena||cena.paused}
        onClick={()=>invokeGameAction(tocando?'stop':'read')}>{tocando?'Parar':'Ouvir'}</button>
      <button data-padh-som="" type="button" className="min-h-11 px-1" onClick={()=>invokeGameAction("stop")}>Testar som</button>
      <button type="button" aria-expanded={painel} aria-controls="voz-folha" className="min-h-11" onClick={()=>abrir(!painel)}>
        {painel?'Fechar controles':'Doutor Poesia'}
      </button>
    </nav>
    <div id="voz-folha" hidden={!painel} className="max-h-[45dvh] shrink-0 overflow-auto px-3">
      {cena && <GameJarvisControls paused={cena.paused} context={{
        game:'batalha-interior',route:pathname,roomId:'hall',roomTitle:'A Cicatriz Invisível · E se…?',
        stage:'explore',stageTitle:cena.title,text:cena.text
      }}/>}
    </div>
    <iframe ref={frame} className="min-h-0 w-full flex-1 border-0" title="A Cicatriz Invisível — E se?"
      srcDoc={roteiro.replace('__ENTRADA__',livro?'livro':'curto')}/>
  </main>;
}

