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

const RODADAS = [
  { foco: "respira", ruido: ["pressa", "ontem", "e se", "barulho", "depois", "medo"] },
  { foco: "agora", ruido: ["amanhã", "culpa", "talvez", "eco", "tarde", "sombra"] },
  { foco: "escuta", ruido: ["ruído", "antes", "quem", "vento", "nunca", "cinza"] },
];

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

export default function PadhGames() {
  const mountRef = useRef<HTMLDivElement>(null);
  const joyRef = useRef({ x: 0, y: 0, ativo: false });
  const [etapa, setEtapa] = useState<Etapa>("explorar");
  const [perto, setPerto] = useState<string | null>(null);
  const [rodada, setRodada] = useState(0);
  const [reflexao, setReflexao] = useState("");
  const [concluiu, setConcluiu] = useState(() => localStorage.getItem("padh-games-atencao") === "1");
  const [erro, setErro] = useState("");

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setErro("Este aparelho não abriu o ambiente 3D. Tente em outro navegador.");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x120826);
    scene.fog = new THREE.Fog(0x120826, 18, 46);
    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 100);

    scene.add(new THREE.AmbientLight(0x8a7bd8, 1.1));
    const luz = new THREE.PointLight(0xf2c14e, 60, 30);
    luz.position.set(0, 6, 0);
    scene.add(luz);

    // Plataforma circular do laboratório
    const chao = new THREE.Mesh(
      new THREE.CircleGeometry(13, 64),
      new THREE.MeshStandardMaterial({ color: 0x241243, roughness: 0.85 })
    );
    chao.rotation.x = -Math.PI / 2;
    scene.add(chao);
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
      new THREE.MeshBasicMaterial({ color: concluiu ? 0xf2c14e : 0x6b4fae, wireframe: true, transparent: true, opacity: 0.9 })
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
      const aceso = p.id === "atencao" && concluiu;
      const anel = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.13, 20, 64),
        new THREE.MeshStandardMaterial({ color: p.cor, emissive: p.cor, emissiveIntensity: aceso ? 1.6 : 0.55, roughness: 0.3 })
      );
      anel.position.y = 2;
      grupo.add(anel);
      const vela = new THREE.Mesh(
        new THREE.CircleGeometry(1.45, 48),
        new THREE.MeshBasicMaterial({ color: p.cor, transparent: true, opacity: aceso ? 0.34 : 0.14, side: THREE.DoubleSide })
      );
      vela.position.y = 2;
      grupo.add(vela);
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
    const doutor = new THREE.Sprite(new THREE.SpriteMaterial({ map: quadros[1], transparent: true }));
    doutor.scale.set(1.5, 2.1, 1);
    doutor.position.set(0, 1.05, 5.5);
    scene.add(doutor);
    const sombra = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 32),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4 })
    );
    sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.03;
    scene.add(sombra);

    const teclas = new Set<string>();
    const kd = (e: KeyboardEvent) => teclas.add(e.key.toLowerCase());
    const ku = (e: KeyboardEvent) => teclas.delete(e.key.toLowerCase());
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);

    const resize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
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
          (doutor.material as THREE.SpriteMaterial).map = quadros[quadroAtual];
        }
        doutor.scale.x = mx < -0.1 ? -1.5 : 1.5;
      } else {
        (doutor.material as THREE.SpriteMaterial).map = quadros[1];
      }
      doutor.position.y = 1.05 + Math.sin(t * 2) * 0.03;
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

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animar);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [concluiu]);

  const portalPerto = PORTAIS.find((p) => p.id === perto);

  const tocarPalavra = (palavra: string) => {
    if (palavra !== RODADAS[rodada].foco) return;
    if (rodada < RODADAS.length - 1) setRodada(rodada + 1);
    else setEtapa("reflexao");
  };

  const concluir = () => {
    localStorage.setItem("padh-games-atencao", "1");
    if (reflexao.trim()) localStorage.setItem("padh-games-reflexao-atencao", reflexao.trim());
    setConcluiu(true);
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

  const palavras = [...RODADAS[rodada].ruido, RODADAS[rodada].foco].sort(
    (a, b) => (a.charCodeAt(0) * (rodada + 3)) % 7 - (b.charCodeAt(0) * (rodada + 3)) % 7
  );

  return (
    <main className="min-h-screen bg-[#120826] text-[#f5efe0]">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <p className="text-xs uppercase tracking-[0.3em] text-[#f2c14e]">PADH Games</p>
        <h1 className="mt-1 font-serif text-3xl">Laboratório Cerebral — A Jornada da Consciência</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#cfc4e8]">
          Ande com o Doutor Poesia pelo laboratório. No computador, use as setas ou W A S D.
          No celular, use o círculo de movimento. Aproxime-se de um portal para entrar.
        </p>
        {concluiu && <p className="mt-2 text-sm text-[#f2c14e]">Dimensão da Atenção acesa no seu Mapa Cerebral. ✦</p>}
        {erro && <p className="mt-3 rounded-lg bg-red-900/40 p-3 text-sm">{erro}</p>}

        <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#6b4fae]/50">
          <div ref={mountRef} className="h-[62vh] w-full touch-none" />

          {etapa === "explorar" && portalPerto && (
            <div className="absolute inset-x-3 bottom-3 rounded-xl bg-[#1d0f3d]/92 p-4 backdrop-blur">
              <p className="font-serif text-lg text-[#f2c14e]">{portalPerto.nome}</p>
              <p className="text-sm text-[#e8e0f5]">“{portalPerto.pergunta}”</p>
              {portalPerto.id === "atencao" ? (
                <button onClick={() => setEtapa("dialogo")} className="mt-3 rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
                  Entrar no portal
                </button>
              ) : (
                <p className="mt-2 text-xs text-[#b7a8dd]">Esta dimensão abre na próxima etapa. Comece pela Atenção, o portal dourado.</p>
              )}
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

        {etapa === "dialogo" && (
          <section className="mt-4 rounded-2xl bg-[#1d0f3d] p-5">
            <p className="text-xs uppercase tracking-widest text-[#f2c14e]">Doutor Poesia</p>
            <p className="mt-2 font-serif text-xl">Para onde sua atenção está indo agora?</p>
            <p className="mt-2 text-sm text-[#cfc4e8]">
              Nesta sala, muitos estímulos chamam ao mesmo tempo. Encontre a palavra que acalma
              e sustente o olhar nela. A atenção é uma lanterna: ela decide o que ganha presença.
            </p>
            <button onClick={() => { setRodada(0); setEtapa("desafio"); }} className="mt-4 rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
              Começar
            </button>
          </section>
        )}

        {etapa === "desafio" && (
          <section className="mt-4 rounded-2xl bg-[#1d0f3d] p-5">
            <p className="text-xs uppercase tracking-widest text-[#f2c14e]">Atenção · {rodada + 1} de {RODADAS.length}</p>
            <p className="mt-2 text-sm text-[#cfc4e8]">Entre o ruído, toque na palavra-foco.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {palavras.map((palavra) => (
                <button
                  key={palavra}
                  onClick={() => tocarPalavra(palavra)}
                  className="rounded-full border border-[#6b4fae] px-4 py-2 text-sm transition hover:border-[#f2c14e] hover:text-[#f2c14e]"
                >
                  {palavra}
                </button>
              ))}
            </div>
          </section>
        )}

        {etapa === "reflexao" && (
          <section className="mt-4 rounded-2xl bg-[#1d0f3d] p-5">
            <p className="text-xs uppercase tracking-widest text-[#f2c14e]">Doutor Poesia</p>
            <p className="mt-2 font-serif text-xl">Onde sua atenção tem morado nos últimos dias?</p>
            <textarea
              value={reflexao}
              onChange={(e) => setReflexao(e.target.value)}
              rows={3}
              placeholder="Escreva sem pressa. Fica guardado neste aparelho."
              className="mt-3 w-full rounded-xl border border-[#6b4fae]/60 bg-[#120826] p-3 text-sm outline-none focus:border-[#f2c14e]"
            />
            <button onClick={() => setEtapa("pratica")} className="mt-4 rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
              Guardar e seguir
            </button>
          </section>
        )}

        {etapa === "pratica" && (
          <section className="mt-4 rounded-2xl bg-[#1d0f3d] p-5">
            <p className="text-xs uppercase tracking-widest text-[#f2c14e]">Prática para o cotidiano</p>
            <p className="mt-2 font-serif text-xl">Hoje, escolha uma atividade e fique nela por cinco minutos, sem trocar de estímulo.</p>
            <p className="mt-2 text-sm text-[#cfc4e8]">Quando a mente fugir, volte como quem volta a lanterna: sem briga, só direção.</p>
            <button onClick={concluir} className="mt-4 rounded-full bg-[#f2c14e] px-5 py-2 font-semibold text-[#241243]">
              Acender a Atenção no Mapa
            </button>
          </section>
        )}

        {etapa === "fim" && (
          <section className="mt-4 rounded-2xl bg-[#1d0f3d] p-5 text-center">
            <p className="font-serif text-2xl text-[#f2c14e]">✦ Atenção acesa</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#cfc4e8]">
              Você atravessou a primeira dimensão do Mapa Cerebral do Leitor Poético.
              As próximas — Emoção e Corpo, Memória, Imaginação e Escolha — abrem em seguida.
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

        <p className="mt-6 text-xs text-[#8f7fc0]">
          Experiência de reflexão e aprendizagem da PCH — Poesia Cognitiva Hipnótica.
          Não é diagnóstico, não promete cura e não substitui acompanhamento profissional.
        </p>
      </div>
    </main>
  );
}
