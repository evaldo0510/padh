import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";
import { PRISONS } from "../games/prisao-interior/content";
import { createDoutorRig } from "../games/avatar/doutorRig";
import GameJarvisControls from "../components/jarvis/GameJarvisControls";

// PADH Games 2.0 — fase padrão: Prisão da Autoimagem.
// Aventura imersiva guiada: câmera em terceira pessoa, Doutor Poesia 3D
// caminhando, colisão simples, objetos interativos e ambiente que se
// transforma conforme as escolhas. Sem diagnóstico ou promessa de cura.
const P = PRISONS[0];
type Etapa = "chegar" | "fragmento1" | "fragmento2" | "escolha1" | "escolha2" | "reflexao" | "fim";
const PARADAS = [0, -14, -28, -42, -56, -68, -80];

export default function AutoimagemFase() {
  const mountRef = useRef<HTMLDivElement>(null);
  const alvoRef = useRef(0);
  const [etapa, setEtapa] = useState<Etapa>("chegar");
  const [retorno, setRetorno] = useState("");
  const [andando, setAndando] = useState(false);
  const idx = ["chegar","fragmento1","fragmento2","escolha1","escolha2","reflexao","fim"].indexOf(etapa);

  useEffect(() => { alvoRef.current = PARADAS[idx]; }, [idx]);

  useEffect(() => {
    const mount = mountRef.current; if (!mount) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x170d28);
    const fog = scene.fog = new THREE.Fog(0x170d28, 12, 55);
    const camera = new THREE.PerspectiveCamera(58, mount.clientWidth / mount.clientHeight, 0.1, 120);

    const ambiente = new THREE.AmbientLight(0x8f7cc9, 0.55); scene.add(ambiente);
    const sol = new THREE.DirectionalLight(0xffd9a0, 1.1);
    sol.position.set(6, 14, 4); sol.castShadow = true; scene.add(sol);
    const luzGuia = new THREE.PointLight(0xc9a35d, 26, 22); scene.add(luzGuia);

    // Chão de pedra com profundidade
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(16, 110),
      new THREE.MeshStandardMaterial({ color: 0x2a1a47, roughness: 0.9 }));
    chao.rotation.x = -Math.PI / 2; chao.position.z = -42; chao.receiveShadow = true; scene.add(chao);
    // Tapete de luz do caminho
    const caminho = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 100),
      new THREE.MeshStandardMaterial({ color: 0x4a2f7d, emissive: 0x2a1650, roughness: 0.6 }));
    caminho.rotation.x = -Math.PI / 2; caminho.position.set(0, 0.02, -42); scene.add(caminho);

    // Espelhos dos dois lados (colisão visual: paredes do corredor)
    const espelhos: THREE.Mesh[] = [];
    const matEspelho = new THREE.MeshStandardMaterial({ color: 0xb9a8e8, metalness: 0.95, roughness: 0.12, emissive: 0x1c1038 });
    const matMoldura = new THREE.MeshStandardMaterial({ color: 0xc9a35d, metalness: 0.8, roughness: 0.35 });
    for (let i = 0; i < 14; i++) {
      for (const lado of [-1, 1]) {
        const g = new THREE.Group();
        const moldura = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.09, 10, 40), matMoldura);
        const vidro = new THREE.Mesh(new THREE.CircleGeometry(1.45, 40), matEspelho.clone());
        vidro.position.z = 0.02;
        g.add(moldura, vidro);
        g.position.set(lado * 4.6, 2.1, -6 - i * 6.5);
        g.rotation.y = lado * -0.5;
        scene.add(g); espelhos.push(vidro);
      }
    }
    // Fragmentos luminosos interativos
    const fragmentos: THREE.Mesh[] = [];
    for (const z of [-14, -28]) {
      const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.45),
        new THREE.MeshStandardMaterial({ color: 0xf2d492, emissive: 0xc9a35d, emissiveIntensity: 1.6 }));
      f.position.set(0, 1.6, z); scene.add(f); fragmentos.push(f);
    }
    // Portal final de luz
    const portal = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 12, 60),
      new THREE.MeshStandardMaterial({ color: 0xf2d492, emissive: 0xc9a35d, emissiveIntensity: 0.7 }));
    portal.position.set(0, 2.8, -86); scene.add(portal);
    const fundoLuz = new THREE.PointLight(0xffd9a0, 12, 40); fundoLuz.position.set(0, 3, -84); scene.add(fundoLuz);
    // Partículas de poeira dourada
    const n = 700, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i*3] = (Math.random()-0.5)*14; pos[i*3+1] = Math.random()*7; pos[i*3+2] = -Math.random()*95; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xf2d492, size: 0.07, transparent: true, opacity: 0.8 })));

    // Doutor Poesia 3D (modelo oficial existente)
    const jogador = new THREE.Group(); scene.add(jogador);
    const rig = createDoutorRig(jogador, mount, "prisao-interior");
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }));
    sombra.rotation.x = -Math.PI/2; sombra.position.y = 0.03; jogador.add(sombra);

    let raf = 0; const relogio = new THREE.Clock(); let zAtual = 2;
    const animar = () => {
      raf = requestAnimationFrame(animar);
      const dt = Math.min(relogio.getDelta(), 0.05); const t = relogio.elapsedTime;
      const alvo = alvoRef.current + 2;
      const dist = alvo - zAtual;
      const move = Math.abs(dist) > 0.08;
      if (move) zAtual += Math.sign(dist) * Math.min(Math.abs(dist), dt * 3.2);
      jogador.position.set(Math.sin(t * 0.6) * 0.15, move ? Math.abs(Math.sin(t * 7)) * 0.06 : 0, zAtual);
      jogador.rotation.y = Math.PI;
      rig.frame({ dt, x: 0, z: zAtual, moving: move, paused: false, reducedMotion: false,
        phase: move ? "explorar" : "dialogo", target: null, camera: camera.position });
      // Câmera fluida em terceira pessoa
      const camAlvo = new THREE.Vector3(jogador.position.x * 0.5, 3.4, zAtual + 8.5);
      camera.position.lerp(camAlvo, 0.045);
      camera.lookAt(0, 1.8, zAtual - 6);
      luzGuia.position.set(0, 3.2, zAtual - 3);
      fragmentos.forEach((f, i) => { f.rotation.y = t * 1.4; f.position.y = 1.6 + Math.sin(t * 2 + i) * 0.18; });
      portal.rotation.z = t * 0.15;
      // Transformação progressiva: quanto mais avança, mais luz e espelhos claros
      const progresso = Math.min(1, Math.abs(zAtual) / 82);
      ambiente.intensity = 0.55 + progresso * 0.75;
      fundoLuz.intensity = 12 + progresso * 60;
      (portal.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.7 + progresso * 2.2;
      espelhos.forEach((e, i) => {
        const m = e.material as THREE.MeshStandardMaterial;
        m.emissive.setHSL(0.72 - progresso * 0.6, 0.55, 0.08 + progresso * 0.22 + Math.sin(t + i) * 0.015);
      });
      fog.near = 12 + progresso * 14;
      renderer.render(scene, camera);
    };
    animar();
    const onResize = () => { camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight); };
    addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", onResize); rig.dispose(); renderer.dispose(); mount.removeChild(renderer.domElement); };
  }, []);

  const avancar = (proxima: Etapa) => { setAndando(true); setEtapa(proxima); setTimeout(() => setAndando(false), 2600); };
  const escolher = (op: { supported: boolean; feedback: string }, proxima: Etapa) => {
    setRetorno(op.feedback);
    if (op.supported) setTimeout(() => { setRetorno(""); avancar(proxima); }, 1600);
  };
  const textoJarvis = etapa === "chegar" ? P.scene
    : etapa === "fragmento1" ? P.clues[0] : etapa === "fragmento2" ? P.clues[1]
    : etapa === "escolha1" ? P.rounds[0].prompt : etapa === "escolha2" ? P.rounds[1].prompt
    : etapa === "reflexao" ? P.reflection : `${P.verse} ${P.practice}`;

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#170d28] text-[#f2e8d5]">
      <div ref={mountRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] text-xs uppercase tracking-[0.25em] text-amber-200">
        <Link to="/padh-games/prisao-interior" className="pointer-events-auto rounded-full bg-black/45 px-3 py-2">Sair</Link>
        <span>Prisão da Autoimagem</span><span>{idx + 1}/7</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#100b1d] via-[#100b1d]/92 to-transparent px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-10">
        <div className="mx-auto max-w-xl">
          <p className="text-xs uppercase tracking-[0.3em] text-amber-300">{P.person} · {P.symbol}</p>
          {etapa === "chegar" && <><h1 className="mt-2 font-serif text-2xl leading-tight">Um espelho fragmentado. Ele só olha a parte de que não gosta.</h1>
            <p className="mt-2 text-sm text-[#e8e0f5]">Caminhe com o Doutor Poesia e encontre os dois fragmentos.</p>
            <button onClick={() => avancar("fragmento1")} className="mt-5 min-h-[58px] w-full animate-pulse rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Caminhar até o primeiro fragmento</button></>}
          {etapa === "fragmento1" && <><h1 className="mt-2 font-serif text-2xl leading-tight">“{P.clues[0]}”</h1>
            <button onClick={() => avancar("fragmento2")} className="mt-5 min-h-[58px] w-full animate-pulse rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Caminhar até o segundo fragmento</button></>}
          {etapa === "fragmento2" && <><h1 className="mt-2 font-serif text-2xl leading-tight">“{P.clues[1]}”</h1>
            <button onClick={() => avancar("escolha1")} className="mt-5 min-h-[58px] w-full animate-pulse rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Diante do espelho</button></>}
          {(etapa === "escolha1" || etapa === "escolha2") && <>
            <h1 className="mt-2 font-serif text-2xl leading-tight">{P.rounds[etapa === "escolha1" ? 0 : 1].prompt}</h1>
            <div className="mt-4 flex flex-col gap-3">
              {P.rounds[etapa === "escolha1" ? 0 : 1].options.map(op =>
                <button key={op.text} onClick={() => escolher(op, etapa === "escolha1" ? "escolha2" : "reflexao")}
                  className="min-h-[58px] w-full rounded-2xl border border-amber-200/50 bg-black/50 px-5 text-left text-base backdrop-blur">{op.text}</button>)}
            </div>
            {retorno && <p className="mt-3 font-serif italic text-amber-200">{retorno}</p>}</>}
          {etapa === "reflexao" && <><h1 className="mt-2 font-serif text-2xl leading-tight">{P.reflection}</h1>
            <button onClick={() => avancar("fim")} className="mt-5 min-h-[58px] w-full animate-pulse rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Atravessar o portal de luz</button></>}
          {etapa === "fim" && <><h1 className="mt-2 whitespace-pre-line font-serif text-2xl italic leading-snug text-amber-100">{P.verse}</h1>
            <p className="mt-3 text-sm text-[#e8e0f5]">Você recebeu a {P.key}. {P.practice}</p>
            <Link to="/padh-games/prisao-interior" className="mt-5 flex min-h-[58px] w-full items-center justify-center rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Voltar às sete prisões</Link></>}
          {andando && <p className="mt-3 text-center text-sm text-amber-200">Caminhando…</p>}
          <div className="mt-4"><GameJarvisControls context={{ game: "prisao-interior", route: "/padh-games/prisao-autoimagem", roomId: "autoimagem", roomTitle: "Prisão da Autoimagem", stage: etapa, stageTitle: P.title, text: textoJarvis }} /></div>
        </div>
      </div>
    </main>
  );
}
