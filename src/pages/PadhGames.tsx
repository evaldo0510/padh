import {JourneyScope,JourneyStatus} from "../games/journey/JourneyStatus";
import {useJourney} from "../games/journey/useJourney";
import {createDoutorRig} from "../games/avatar/doutorRig";
import {createArtifact,createPortalSurround,type ArtId} from "../games/visual/artFactory";
import {compactScene,fitArtRenderer,installWorldArt,disposeArtScene,markArtFrame,artStatsEnabled} from "../games/visual/worldArt";
import GameJarvisControls from "../components/jarvis/GameJarvisControls";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";

// PADH Games — Laboratório Cerebral (MVP 0.1)
// Direção aprovada por Evaldo com o GPT (31/12/2026): experiência híbrida,
// câmera em terceira pessoa, Doutor Poesia guia, Three.js, módulo do PADH.
// PCH = Poesia Cognitiva Hipnótica. PADH = Poesia Aplicada ao Desenvolvimento Humano.

const PORTAIS = [
  { id: "atencao", nome: "Atenção", cor: 0xf2c14e, pergunta: "Para onde sua atenção está indo agora?" },
  { id: "emocao", nome: "Emoção e Corpo", cor: 0xe07a5f, pergunta: "O que seu corpo percebe antes de sua mente explicar?" },
  { id: "memoria", nome: "Memória e Associação", cor: 0x9b7ede, pergunta: "O que o presente está despertando do passado?" },
  { id: "imaginacao", nome: "Imaginação", cor: 0x6fc3df, pergunta: "Que futuro sua imaginação está construindo?" },
  { id: "escolha", nome: "Interpretação e Escolha", cor: 0x8fd694, pergunta: "Que significado você está dando ao que aconteceu?" },
];

type Etapa = "explorar" | "dialogo" | "desafio" | "reflexao" | "pratica" | "fim";


type Rodada = { pergunta: string; opcoes: { texto: string; certa?: boolean; retorno: string }[] };
type Conteudo = { frase: string; dialogo: string; rodadas: Rodada[]; reflexao: string; pratica: string };

const CONTEUDO: Record<string, Conteudo> = {
  atencao: {
    frase: "A atenção é uma lanterna. Ela não cria tudo o que existe, mas decide o que ganha presença.",
    dialogo: "Nesta sala, muitos estímulos chamam ao mesmo tempo. Encontre a palavra que acalma e sustente o olhar nela.",
    rodadas: [
      { pergunta: "Entre o ruído, toque na palavra-foco.", opcoes: ["pressa","ontem","respira","e se","barulho","depois"].map(t=>({texto:t,certa:t==="respira",retorno:t==="respira"?"Isso. O foco acende.":"Ruído. Volte a lanterna."})) },
      { pergunta: "O ambiente mudou. Encontre o foco de novo.", opcoes: ["amanhã","agora","culpa","talvez","eco","tarde"].map(t=>({texto:t,certa:t==="agora",retorno:t==="agora"?"Presença.":"Isso puxa para fora. Volte."})) },
      { pergunta: "Última vez: sustente a atenção.", opcoes: ["ruído","antes","quem","escuta","vento","nunca"].map(t=>({texto:t,certa:t==="escuta",retorno:t==="escuta"?"Você sustentou.":"Quase. Respire e olhe de novo."})) },
    ],
    reflexao: "Onde sua atenção tem morado nos últimos dias?",
    pratica: "Hoje, escolha uma atividade e fique nela por cinco minutos, sem trocar de estímulo.",
  },
  emocao: {
    frase: "Nem toda emoção pede uma reação imediata. Algumas pedem primeiro escuta.",
    dialogo: "Aqui o cenário respira com você. Antes de explicar, perceba: o corpo sempre fala primeiro.",
    rodadas: [
      { pergunta: "Uma mensagem difícil chega. O peito aperta. Qual é o primeiro passo?", opcoes: [
        {texto:"Responder na hora, do jeito que vier", retorno:"A reação manda. Respire antes."},
        {texto:"Perceber o aperto e respirar", certa:true, retorno:"Isso: escuta antes da resposta."},
        {texto:"Ignorar e fingir que não sentiu", retorno:"O corpo continua falando. Escute."}]},
      { pergunta: "O coração acelera antes de uma conversa importante. O que isso é?", opcoes: [
        {texto:"Um defeito meu", retorno:"Não é defeito. É informação."},
        {texto:"Informação do corpo pedindo preparo", certa:true, retorno:"Emoção é energia e movimento."},
        {texto:"Sinal para desistir", retorno:"Nem sempre. Primeiro escute."}]},
      { pergunta: "A raiva sobe. Como atravessar sem se machucar nem machucar?", opcoes: [
        {texto:"Nomear: estou com raiva, e pausar", certa:true, retorno:"Nomear já muda a intensidade."},
        {texto:"Descontar em quem estiver perto", retorno:"A emoção passa, o estrago fica."},
        {texto:"Engolir e sorrir forçado", retorno:"Guardado, volta maior. Nomeie."}]},
    ],
    reflexao: "O que seu corpo tem tentado te dizer ultimamente?",
    pratica: "Antes de responder a algo difícil hoje, faça uma pausa de respiração e nomeie o que o corpo sente.",
  },
  memoria: {
    frase: "A memória não guarda apenas acontecimentos. Ela guarda significados.",
    dialogo: "Este é o arquivo vivo. Cada porta guarda uma cena — e cada cena, um significado que pode ser revisto.",
    rodadas: [
      { pergunta: "Uma crítica pequena dói demais. O que pode estar acontecendo?", opcoes: [
        {texto:"A pessoa é má e pronto", retorno:"Talvez. Mas olhe o eco."},
        {texto:"O presente despertou uma lembrança antiga", certa:true, retorno:"Não reagimos só ao que acontece."},
        {texto:"Sou fraco, é isso", retorno:"Não é fraqueza. É associação."}]},
      { pergunta: "Fato, lembrança ou interpretação: 'Ele não respondeu minha mensagem.'", opcoes: [
        {texto:"Fato", certa:true, retorno:"Fato é o que aconteceu. O resto é leitura."},
        {texto:"Interpretação", retorno:"A frase só diz o que houve. Interpretação vem depois."},
        {texto:"Lembrança", retorno:"Isso é presente. A lembrança entra no significado."}]},
      { pergunta: "E a frase 'ele não se importa comigo'?", opcoes: [
        {texto:"Fato", retorno:"Isso é uma leitura, não um fato."},
        {texto:"Interpretação", certa:true, retorno:"Separar fato de interpretação liberta."},
        {texto:"Prova", retorno:"Sentimento não é prova. É sinal."}]},
    ],
    reflexao: "Que lembrança antiga ainda colore o seu presente?",
    pratica: "Diante de uma reação intensa hoje, pergunte: isso pertence somente ao presente?",
  },
  imaginacao: {
    frase: "Imaginar não é prever. É ensaiar possibilidades.",
    dialogo: "Neste espaço, o pensamento muda a paisagem. A mesma ponte pode ser medo — ou caminho.",
    rodadas: [
      { pergunta: "Você imagina que tudo vai dar errado amanhã. Isso é:", opcoes: [
        {texto:"Uma previsão certa", retorno:"Imaginação não é profecia."},
        {texto:"Um ensaio de um futuro possível", certa:true, retorno:"Um entre vários. Ensaiar outros também."},
        {texto:"Um sinal para não tentar", retorno:"Medo ensaiado não é destino."}]},
      { pergunta: "Diante de uma preocupação, o que amplia o caminho?", opcoes: [
        {texto:"Imaginar três desfechos possíveis", certa:true, retorno:"Possibilidade separada de certeza."},
        {texto:"Repetir o pior cenário", retorno:"Isso estreita. Amplie."},
        {texto:"Não pensar em nada", retorno:"Evitar não constrói ponte."}]},
      { pergunta: "A ponte à frente parece quebrada. Como atravessar?", opcoes: [
        {texto:"Imaginar a ponte inteira e dar o primeiro passo", certa:true, retorno:"A imagem nova sustenta o passo."},
        {texto:"Esperar a ponte se consertar sozinha", retorno:"A paisagem muda com você."},
        {texto:"Voltar e desistir do outro lado", retorno:"O outro lado continua chamando."}]},
    ],
    reflexao: "Que futuro sua imaginação tem construído — e qual você quer construir?",
    pratica: "Diante de uma preocupação hoje, imagine pelo menos três desfechos possíveis antes de decidir.",
  },
  escolha: {
    frase: "Você nem sempre escolhe o que acontece. Mas pode participar da escolha do significado e da resposta.",
    dialogo: "Chegamos à encruzilhada. A mesma cena, vários ângulos. Entre o acontecimento e a resposta, mora a sua liberdade.",
    rodadas: [
      { pergunta: "Um amigo cancela o encontro. Primeira leitura: 'não sou importante'. Segunda leitura possível?", opcoes: [
        {texto:"Ele está sobrecarregado hoje", certa:true, retorno:"Segunda interpretação, mesma cena."},
        {texto:"Ninguém gosta de mim", retorno:"Isso amplia a dor, não a leitura."},
        {texto:"Vou cancelar tudo também", retorno:"Reação, não escolha."}]},
      { pergunta: "Onde nasce parte da liberdade?", opcoes: [
        {texto:"Em controlar os outros", retorno:"Isso nunca esteve na sua mão."},
        {texto:"Na interpretação entre fato e resposta", certa:true, retorno:"É aí que você participa."},
        {texto:"Em nunca sentir nada", retorno:"Sentir faz parte. Escolher, também."}]},
      { pergunta: "Antes de concluir sobre alguém, o passo sábio é:", opcoes: [
        {texto:"Formular uma segunda interpretação", certa:true, retorno:"E escolher a resposta coerente com seus valores."},
        {texto:"Concluir rápido para não sofrer", retorno:"Pressa fecha a encruzilhada."},
        {texto:"Perguntar para todo mundo menos para a pessoa", retorno:"A cena tem outro ângulo: o dela."}]},
    ],
    reflexao: "Que significado você tem dado ao que aconteceu — e qual quer dar daqui em diante?",
    pratica: "Antes de concluir algo hoje, formule uma segunda interpretação possível.",
  },
};


function rotulo(texto: string, cor: string) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const g = c.getContext("2d")!;
  g.font = "600 44px Georgia, serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = cor; g.shadowBlur = 18;
  g.fillStyle = "#f5efe0";
  g.fillText(texto, 256, 64);
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(4.4, 1.1, 1);
  return sp;
}

export default function PadhGames(){return <JourneyScope Room={LaboratorioRoom}/>;}
function LaboratorioRoom({userId}:{userId:string|null}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const joyRef = useRef({ x: 0, y: 0, ativo: false });
  const [etapa, setEtapa] = useState<Etapa>("explorar");
  const [perto, setPerto] = useState<string | null>(null);
  const [rodada, setRodada] = useState(0);
  const [reflexao, setReflexao] = useState("");
  const journey=useJourney("laboratorio",userId);
  const concluidas:string[]=journey.completed;
  const proximo=PORTAIS.find(p=>!concluidas.includes(p.id));
  const [dimensao, setDimensao] = useState("atencao");
  const etapaRef=useRef(etapa),dimensaoRef=useRef(dimensao);
  etapaRef.current=etapa;dimensaoRef.current=dimensao;
  const [retorno, setRetorno] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !compactScene(mount), powerPreference: "high-performance" });
    } catch {
      setErro("Este aparelho não abriu o ambiente 3D. Tente em outro navegador.");
      return;
    }
    fitArtRenderer(renderer,mount);
    const stats=artStatsEnabled();
    renderer.domElement.style.width="100%";renderer.domElement.style.height="100%";renderer.domElement.style.display="block";
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x120826);
    scene.fog = new THREE.Fog(0x120826, 18, 46);
    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 100);

    scene.add(new THREE.HemisphereLight(0xf2e7ff,0x5d427e,1.7));
    const fill=new THREE.DirectionalLight(0xffeedc,1.3);fill.position.set(4,8,5);scene.add(fill);
    const luz = new THREE.PointLight(0xf2c14e, 38, 30);
    luz.position.set(0, 6, 0);
    scene.add(luz);

    // Plataforma circular do laboratório
    const chao = new THREE.Mesh(
      new THREE.CircleGeometry(13, 64),
      new THREE.MeshStandardMaterial({ color: 0x241243, roughness: 0.85 })
    );
    chao.rotation.x = -Math.PI / 2;
    scene.add(chao);
    const releaseArt=installWorldArt(scene,"laboratorio",chao);
    [4.5, 8, 12.4].forEach((r, i) => {
      const anel = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.06, r + 0.06, 96),
        new THREE.MeshBasicMaterial({ color: i === 1 ? 0xf2c14e : 0x6b4fae, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
      );
      anel.rotation.x = -Math.PI / 2; anel.position.y = 0.02;
      scene.add(anel);
    });

    // Estrelas
    const nEstrelas = 500;
    const pos = new Float32Array(nEstrelas * 3);
    for (let i = 0; i < nEstrelas; i++) {
      const a = Math.random() * Math.PI * 2, r = 16 + Math.random() * 22, y = Math.random() * 18;
      pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
    }
    const geoEstrelas = new THREE.BufferGeometry();
    geoEstrelas.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(geoEstrelas, new THREE.PointsMaterial({ color: 0xf5efe0, size: 0.09 })));

    // Mapa Cerebral central (esfera de luz que acende)
    const mapa = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 2),
      new THREE.MeshBasicMaterial({ color: concluidas.length >= 5 ? 0xf2c14e : concluidas.length > 0 ? 0xb98a3e : 0x6b4fae, wireframe: true, transparent: true, opacity: 0.9 })
    );
    mapa.position.y = 2.6;
    scene.add(mapa);
    const pilar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.55, 1.6, 24),
      new THREE.MeshStandardMaterial({ color: 0x33205e, roughness: 0.6 })
    );
    pilar.position.y = 0.8;
    scene.add(pilar);

    // Portais das cinco dimensões
    const portais: { id: string; grupo: THREE.Group; anel: THREE.Mesh }[] = [];
    PORTAIS.forEach((p, i) => {
      const ang = (i / PORTAIS.length) * Math.PI * 2 - Math.PI / 2;
      const grupo = new THREE.Group();
      grupo.position.set(Math.cos(ang) * 10, 0, Math.sin(ang) * 10);
      grupo.lookAt(0, 0, 0);
      const aceso = concluidas.includes(p.id);
      const anel = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.13, 10, 48),
        new THREE.MeshStandardMaterial({ color: p.cor, emissive: p.cor, emissiveIntensity: aceso ? 1.6 : 0.55, roughness: 0.3 })
      );
      anel.position.y = 2;
      grupo.add(anel);grupo.add(createPortalSurround("laboratorio"));
      const vela = new THREE.Mesh(
        new THREE.CircleGeometry(1.45, 48),
        new THREE.MeshBasicMaterial({ color: p.cor, transparent: true, opacity: aceso ? 0.18 : 0.065, side: THREE.DoubleSide })
      );
      vela.position.y = 2;
      grupo.add(vela);
      const artifact=createArtifact(p.id as ArtId);artifact.position.set(0,2,.13);grupo.add(artifact);
      const nome = rotulo(p.nome, "#" + p.cor.toString(16).padStart(6, "0"));
      nome.position.y = 4.1;
      grupo.add(nome);
      scene.add(grupo);
      portais.push({ id: p.id, grupo, anel });
    });

    // Doutor Poesia (quadros de caminhada como presença 3D no ambiente)
    const quadros = [1, 2, 3, 4].map((n) =>
      new THREE.TextureLoader().load(`/imagens/doutor-andando-${n}.png`)
    );
    // Root remains the existing movement/collision/camera coordinate. The
    // official art is shown unchanged if GLB fails or ?avatar=2d is requested.
    const doutor=new THREE.Group();doutor.position.set(0,0,5.5);scene.add(doutor);
    const spriteDoutor=new THREE.Sprite(new THREE.SpriteMaterial({map:quadros[1],transparent:true,depthWrite:false}));
    spriteDoutor.scale.set(1.5,2.1,1);spriteDoutor.position.y=1.05;doutor.add(spriteDoutor);
    const rig=createDoutorRig(doutor,mount,"laboratorio"),rigTarget=new THREE.Vector3();
    const reduceQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
    const sombra = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 32),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4 })
    );
    sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.03;
    scene.add(sombra);

    const teclas = new Set<string>();
    const kd = (e: KeyboardEvent) => { if (e.target instanceof HTMLElement && e.target.closest("input,textarea,select,[contenteditable],[data-jarvis-panel],[data-jarvis-controls]")) return; teclas.add(e.key.toLowerCase()); };
    const ku = (e: KeyboardEvent) => teclas.delete(e.key.toLowerCase());
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);

    const resize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      fitArtRenderer(renderer,mount);
    };
    window.addEventListener("resize", resize);

    let raf = 0;
    let ultimo = performance.now();
    let quadroAtual = 1;
    let tempoQuadro = 0;
    let pertoAtual: string | null = null;
    const camAlvo = new THREE.Vector3();

    const animar = (agora: number) => {
      raf = requestAnimationFrame(animar);
      const dt = Math.min((agora - ultimo) / 1000, 0.05);
      ultimo = agora;
      const t = agora / 1000;

      let mx = 0, mz = 0;
      if (teclas.has("a") || teclas.has("arrowleft")) mx -= 1;
      if (teclas.has("d") || teclas.has("arrowright")) mx += 1;
      if (teclas.has("w") || teclas.has("arrowup")) mz -= 1;
      if (teclas.has("s") || teclas.has("arrowdown")) mz += 1;
      if (joyRef.current.ativo) { mx += joyRef.current.x; mz += joyRef.current.y; }
      const andando = Math.hypot(mx, mz) > 0.15;
      if (andando) {
        const norm = Math.hypot(mx, mz);
        doutor.position.x += (mx / norm) * 4.2 * dt;
        doutor.position.z += (mz / norm) * 4.2 * dt;
        const r = Math.hypot(doutor.position.x, doutor.position.z);
        if (r > 11.6) { doutor.position.x *= 11.6 / r; doutor.position.z *= 11.6 / r; }
        if (r < 1.4 && r > 0.01) { doutor.position.x *= 1.4 / r; doutor.position.z *= 1.4 / r; }
        tempoQuadro += dt;
        if (tempoQuadro > 0.16) {
          tempoQuadro = 0;
          quadroAtual = (quadroAtual + 1) % 4;
          spriteDoutor.material.map = quadros[quadroAtual];
        }
        spriteDoutor.scale.x = mx < -0.1 ? -1.5 : 1.5;
      } else {
        spriteDoutor.material.map = quadros[1];
      }
      spriteDoutor.position.y = 1.05 + (reduceQuery.matches?0:Math.sin(t * 2) * 0.03);
      sombra.position.x = doutor.position.x;
      sombra.position.z = doutor.position.z;

      // Câmera em terceira pessoa seguindo o Doutor
      camAlvo.set(doutor.position.x * 0.55, 5.2, doutor.position.z * 0.55 + 9.5);
      camera.position.lerp(camAlvo, 0.05);
      camera.lookAt(doutor.position.x * 0.8, 1.6, doutor.position.z * 0.8 - 1.5);

      mapa.rotation.y = t * 0.25;
      mapa.position.y = 2.6 + Math.sin(t * 1.4) * 0.12;
      portais.forEach((p, i) => {
        p.anel.rotation.z = t * 0.3 + i;
        const d = Math.hypot(doutor.position.x - p.grupo.position.x, doutor.position.z - p.grupo.position.z);
        const escala = d < 3.2 ? 1.12 : 1;
        p.anel.scale.setScalar(escala);
      });

      let novoPerto: string | null = null;
      for (const p of portais) {
        const d = Math.hypot(doutor.position.x - p.grupo.position.x, doutor.position.z - p.grupo.position.z);
        if (d < 3.2) novoPerto = p.id;
      }
      if (novoPerto !== pertoAtual) { pertoAtual = novoPerto; setPerto(novoPerto); }
      const phase=etapaRef.current,focus=portais.find(p=>p.id===(phase==="explorar"?novoPerto:dimensaoRef.current));
      rig.frame({dt,x:mx,z:mz,moving:andando,paused:false,reducedMotion:reduceQuery.matches,phase,target:focus?focus.grupo.getWorldPosition(rigTarget):null,camera:camera.position});
      spriteDoutor.visible=!rig.isReady();

      renderer.render(scene, camera);markArtFrame(renderer,mount,stats);
    };
    raf = requestAnimationFrame(animar);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      window.removeEventListener("resize", resize);
      rig.dispose();releaseArt();disposeArtScene(scene);quadros.forEach(t=>t.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [concluidas]);

  const portalPerto = PORTAIS.find((p) => p.id === perto);

  const conteudo = CONTEUDO[dimensao];
  const portalAtual = PORTAIS.find((p) => p.id === dimensao)!;
  const stageNames: Record<Etapa,string> = {explorar:"Exploração",dialogo:"Diálogo",desafio:"Desafio",reflexao:"Reflexão",pratica:"Prática",fim:"Conclusão"};
  const jarvisText = etapa === "explorar" ? "Ande pelo laboratório e aproxime-se de um portal para entrar." :
    etapa === "dialogo" ? [portalAtual.pergunta,conteudo.dialogo,conteudo.frase].join("\n") :
    etapa === "desafio" ? [conteudo.rodadas[rodada]?.pergunta,...(conteudo.rodadas[rodada]?.opcoes.map(o=>o.texto)??[])].filter(Boolean).join("\n") :
    etapa === "reflexao" ? conteudo.reflexao : etapa === "pratica" ? [conteudo.pratica,conteudo.frase].join("\n") : "A dimensão foi acesa no Mapa Cerebral.";

  const tocarOpcao = (opcao: { texto: string; certa?: boolean; retorno: string }) => {
    setRetorno(opcao.retorno);
    if (!opcao.certa) return;
    setTimeout(() => {
      setRetorno("");
      if (rodada < conteudo.rodadas.length - 1) setRodada(rodada + 1);
      else setEtapa("reflexao");
    }, 900);
  };

  const concluir = () => {
    journey.complete(dimensao);
    // A reflexão é voluntária e permanece somente em memória nesta etapa.
    setReflexao("");
    setEtapa("fim");
  };

  // Joystick virtual
  const joyBase = useRef<HTMLDivElement>(null);
  const joyMove = (e: React.TouchEvent) => {
    const base = joyBase.current;
    if (!base) return;
    const r = base.getBoundingClientRect();
    const toque = e.touches[0];
    let dx = (toque.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let dy = (toque.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; }
    joyRef.current = { x: dx, y: dy, ativo: true };
  };
  const joyFim = () => { joyRef.current = { x: 0, y: 0, ativo: false }; };



  return (
    <main className="min-h-screen bg-[#120826] text-[#f5efe0]">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <p className="text-xs uppercase tracking-[0.3em] text-[#f2c14e]">PADH Games</p>
        <h1 className="mt-1 font-serif text-3xl">Laboratório Cerebral — A Jornada da Consciência</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#cfc4e8]">
          Ande com o Doutor Poesia pelo laboratório. No computador, use as setas ou W A S D.
          No celular, use o círculo de movimento. Aproxime-se de um portal para entrar.
        </p>
        <p className="mt-2 text-sm text-[#f2c14e]">Mapa Cerebral: {concluidas.length} de 5 dimensões acesas {concluidas.length > 0 && "✦".repeat(concluidas.length)}</p>
        <JourneyStatus {...journey}/>
        {etapa==="explorar"&&proximo&&<button type="button" onClick={()=>{setDimensao(proximo.id);setReflexao("");setEtapa("dialogo");}} className="mb-2 rounded-full border border-[#f2c14e] px-4 py-2 text-sm text-[#f2c14e]">Continuar: {proximo.nome}</button>}
        {erro && <p className="mt-3 rounded-lg bg-red-900/40 p-3 text-sm">{erro}</p>}

        <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#6b4fae]/50">
          <div ref={mountRef} className="h-[62vh] w-full touch-none" />

          {etapa === "explorar" && portalPerto && (
            <div className="absolute inset-x-3 bottom-3 rounded-xl bg-[#1d0f3d]/92 p-4 backdrop-blur">
              <p className="font-serif text-lg text-[#f2c14e]">{portalPerto.nome}</p>
              <p className="text-sm text-[#e8e0f5]">“{portalPerto.pergunta}”</p>
              <button onClick={() => { setDimensao(portalPerto.id); setReflexao(""); setEtapa("dialogo"); }} className="mt-3 rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
                {concluidas.includes(portalPerto.id) ? "Revisitar o portal" : "Entrar no portal"}
              </button>
            </div>
          )}

          <div
            ref={joyBase}
            onTouchStart={joyMove}
            onTouchMove={joyMove}
            onTouchEnd={joyFim}
            className="absolute bottom-4 left-4 flex h-28 w-28 items-center justify-center rounded-full border border-[#f5efe0]/30 bg-white/5 text-[10px] uppercase tracking-widest text-[#cfc4e8] sm:hidden"
          >
            mover
          </div>
        </div>

        <GameJarvisControls context={{game:"laboratorio",route:"/padh-games",roomId:etapa==="explorar"?"hall":dimensao,roomTitle:etapa==="explorar"?"Laboratório Cerebral":portalAtual.nome,stage:etapa,stageTitle:stageNames[etapa],text:jarvisText}}/>
        {etapa === "dialogo" && (
          <section className="mt-4 rounded-2xl bg-[#1d0f3d] p-5">
            <p className="text-xs uppercase tracking-widest text-[#f2c14e]">Doutor Poesia</p>
            <p className="mt-2 font-serif text-xl">{portalAtual.pergunta}</p>
            <p className="mt-2 text-sm text-[#cfc4e8]">{conteudo.dialogo}</p>
            <p className="mt-2 font-serif italic text-[#f2c14e]">“{conteudo.frase}”</p>
            <button onClick={() => { setRodada(0); setEtapa("desafio"); }} className="mt-4 rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
              Começar
            </button>
          </section>
        )}

        {etapa === "desafio" && (
          <section className="mt-4 rounded-2xl bg-[#1d0f3d] p-5">
            <p className="text-xs uppercase tracking-widest text-[#f2c14e]">{portalAtual.nome} · {rodada + 1} de {conteudo.rodadas.length}</p>
            <p className="mt-2 text-sm text-[#cfc4e8]">{conteudo.rodadas[rodada].pergunta}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {conteudo.rodadas[rodada].opcoes.map((opcao) => (
                <button
                  key={opcao.texto}
                  onClick={() => tocarOpcao(opcao)}
                  className="rounded-full border border-[#6b4fae] px-4 py-2 text-left text-sm transition hover:border-[#f2c14e] hover:text-[#f2c14e]"
                >
                  {opcao.texto}
                </button>
              ))}
            </div>
            {retorno && <p className="mt-3 font-serif italic text-[#f2c14e]">{retorno}</p>}
          </section>
        )}

        {etapa === "reflexao" && (
          <section className="mt-4 rounded-2xl bg-[#1d0f3d] p-5">
            <p className="text-xs uppercase tracking-widest text-[#f2c14e]">Doutor Poesia</p>
            <p className="mt-2 font-serif text-xl">{conteudo.reflexao}</p>
            <textarea
              value={reflexao}
              onChange={(e) => setReflexao(e.target.value)}
              rows={3}
              placeholder="Se quiser, escreva. O texto não será salvo."
              className="mt-3 w-full rounded-xl border border-[#6b4fae]/60 bg-[#120826] p-3 text-sm outline-none focus:border-[#f2c14e]"
            />
            <button onClick={() => setEtapa("pratica")} className="mt-4 rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
              Seguir
            </button>
          </section>
        )}

        {etapa === "pratica" && (
          <section className="mt-4 rounded-2xl bg-[#1d0f3d] p-5">
            <p className="text-xs uppercase tracking-widest text-[#f2c14e]">Prática para o cotidiano</p>
            <p className="mt-2 font-serif text-xl">{conteudo.pratica}</p>
            <p className="mt-2 font-serif italic text-[#f2c14e]">“{conteudo.frase}”</p>
            <button onClick={concluir} className="mt-4 rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
              Acender {portalAtual.nome} no Mapa
            </button>
          </section>
        )}

        {etapa === "fim" && (
          <section className="mt-4 rounded-2xl bg-[#1d0f3d] p-5 text-center">
            <p className="font-serif text-2xl text-[#f2c14e]">✦ {portalAtual.nome} acesa</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#cfc4e8]">
              {concluidas.length >= 5
                ? "Mapa Cerebral completo: atenção, emoção, memória, imaginação e escolha acesas. Você não apenas aprendeu sobre a consciência — praticou maneiras de perceber, sentir, lembrar, imaginar e escolher."
                : `Você acendeu ${concluidas.length} de 5 dimensões do Mapa Cerebral do Leitor Poético. Volte ao laboratório e atravesse o próximo portal.`}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button onClick={() => setEtapa("explorar")} className="rounded-full border border-[#f2c14e] px-5 py-2 text-[#f2c14e]">
                Voltar ao laboratório
              </button>
              <Link to="/jornada" className="rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
                Viver o PADH
              </Link>
            </div>
          </section>
        )}

        <section className="mt-6 rounded-2xl bg-[#1d0f3d] p-5 text-center">
          <p className="font-serif text-xl text-[#f2c14e]">A Travessia</p>
          <p className="mt-1 text-sm text-[#cfc4e8]">Uma porta só. O Doutor Poesia conduz, você sente, escolhe e sai com o seu poema.</p>
          <Link to="/padh-games/travessia" className="mt-3 inline-flex rounded-full bg-[#f2c14e] px-6 py-3 font-semibold text-[#241243]">Começar minha travessia</Link>
        </section>
        <section className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-[#1d0f3d] p-5">
            <img src="/padh-games/art/covers/prisao-interior.webp" alt="Símbolos originais: espelho, máscara e relógio" width={960} height={540} loading="lazy" decoding="async" className="mb-3 aspect-video w-full rounded-xl object-cover" />
            <p className="font-serif text-lg text-[#f2c14e]">Prisão Interior — A Jornada da Liberdade</p>
            <p className="mt-1 text-sm text-[#cfc4e8]">Sete experiências simbólicas para explorar situações, interpretações e escolhas.</p>
            <Link to="/padh-games/prisao-interior" className="mt-3 inline-flex rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
              Explorar Prisão Interior →
            </Link>
          </div>
          <div className="rounded-2xl bg-[#1d0f3d] p-5">
            <img src="/padh-games/art/covers/batalha-interior.webp" alt="Dois objetos de encontro e duas formas que se unem, em galeria roxa e dourada" width={960} height={540} loading="lazy" decoding="async" className="mb-3 aspect-video w-full rounded-xl object-cover" />
            <p className="font-serif text-lg text-[#f2c14e]">Batalha Interior — O Conflito das Escolhas</p>
            <p className="mt-1 text-sm text-[#cfc4e8]">Pensamentos, desejos e receios em tensão: observar, compreender e escolher — sem derrotar partes de si.</p>
            <Link to="/padh-games/batalha-interior" className="mt-3 inline-flex rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
              Explorar Batalha Interior →
            </Link>
          </div>
        </section>
        <section className="mt-3 rounded-2xl bg-[#1d0f3d] p-5">
          <p className="font-serif text-lg text-[#f2c14e]">O conteúdo do PADH, dentro do jogo</p>
          <p className="mt-1 text-sm text-[#cfc4e8]">Cada dimensão conecta com o conteúdo que já existe na plataforma:</p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Link to="/jornada" className="rounded-full border border-[#6b4fae] px-4 py-2 hover:border-[#f2c14e]">Jornada Viver</Link>
            <Link to="/ferramentas" className="rounded-full border border-[#6b4fae] px-4 py-2 hover:border-[#f2c14e]">8 Ferramentas</Link>
            <Link to="/mapa-cerebral" className="rounded-full border border-[#6b4fae] px-4 py-2 hover:border-[#f2c14e]">Mapa Cerebral</Link>
            <Link to="/ciencia" className="rounded-full border border-[#6b4fae] px-4 py-2 hover:border-[#f2c14e]">Ciência</Link>
            <Link to="/formacao" className="rounded-full border border-[#6b4fae] px-4 py-2 hover:border-[#f2c14e]">Formação</Link>
            <Link to="/livro-curso" className="rounded-full border border-[#6b4fae] px-4 py-2 hover:border-[#f2c14e]">Livro-Curso</Link>
          </div>
        </section>

        <p className="mt-6 text-xs text-[#8f7fc0]">
          Experiência de reflexão e aprendizagem da PCH — Poesia Cognitiva Hipnótica. A jornada registra apenas atividades concluídas. Não salva reflexões novas nem conversas. Registros locais antigos de escrita não são importados para a conta.
          Não é diagnóstico, não promete cura e não substitui acompanhamento profissional.
        </p>
      </div>
    </main>
  );
}
