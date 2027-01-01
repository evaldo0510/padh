import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";
import { createDoutorRig } from "../games/avatar/doutorRig";
import GameJarvisControls from "../components/jarvis/GameJarvisControls";

// A Batalha Invisível — Prólogo: A Cicatriz Invisível.
// Movimento físico = movimento na vida: dar passos para trás amplia a
// perspectiva e as grades viram névoa. PCH, sem diagnóstico ou promessa de cura.
type Cena = "chegada" | "juiz" | "perspectiva" | "voz" | "gesto" | "fim";

export default function CicatrizInvisivel() {
  const mountRef = useRef<HTMLDivElement>(null);
  const joyRef = useRef({ x: 0, y: 0 });
  const posRef = useRef({ x: 0, z: 6 });
  const [cena, setCena] = useState<Cena>("chegada");
  const [passos, setPassos] = useState(0);
  const [resposta, setResposta] = useState("");
  const cenaRef = useRef(cena); cenaRef.current = cena;

  useEffect(() => {
    if (cena === "fim") {
      try { localStorage.setItem("padh.cicatriz.concluida", "1"); } catch { /* modo privado */ }
    }
  }, [cena]);

  useEffect(() => {
    const mount = mountRef.current; if (!mount) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2b1a33);
    scene.fog = new THREE.Fog(0x2b1a33, 14, 60);
    const camera = new THREE.PerspectiveCamera(58, mount.clientWidth / mount.clientHeight, 0.1, 120);
    scene.add(new THREE.AmbientLight(0xcbb7e8, 0.7));
    const sol = new THREE.DirectionalLight(0xffd9a0, 1.6);
    sol.position.set(8, 16, 6); sol.castShadow = true; scene.add(sol);
    const luzEspelho = new THREE.PointLight(0xf2d492, 20, 26); luzEspelho.position.set(0, 3, -10); scene.add(luzEspelho);

    const chao = new THREE.Mesh(new THREE.PlaneGeometry(30, 60),
      new THREE.MeshStandardMaterial({ color: 0x6b4a35, roughness: 1 }));
    chao.rotation.x = -Math.PI / 2; chao.position.z = -12; chao.receiveShadow = true; scene.add(chao);
    // Estrada escondida atrás das grades
    const estrada = new THREE.Mesh(new THREE.PlaneGeometry(4, 34),
      new THREE.MeshStandardMaterial({ color: 0xd9b380, emissive: 0x6b4a1e, roughness: 0.8 }));
    estrada.rotation.x = -Math.PI / 2; estrada.position.set(0, 0.03, -30); estrada.visible = false; scene.add(estrada);
    // Casa simples do terreiro
    const casa = new THREE.Group();
    const parede = new THREE.Mesh(new THREE.BoxGeometry(9, 4.6, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: 0.9 }));
    parede.position.y = 2.3; casa.add(parede);
    const telhado = new THREE.Mesh(new THREE.ConeGeometry(6.4, 2.2, 4),
      new THREE.MeshStandardMaterial({ color: 0x9c4a2f, roughness: 0.9 }));
    telhado.position.y = 5.7; telhado.rotation.y = Math.PI / 4; casa.add(telhado);
    const porta = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.8, 0.15),
      new THREE.MeshStandardMaterial({ color: 0x2f5d8a, roughness: 0.7 }));
    porta.position.set(-2.4, 1.4, 0.3); casa.add(porta);
    casa.position.set(-7.5, 0, -14); casa.rotation.y = 0.5; scene.add(casa);
    // Espelho grande
    const espelho = new THREE.Group();
    const moldura = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.14, 12, 60),
      new THREE.MeshStandardMaterial({ color: 0xc9a35d, metalness: 0.85, roughness: 0.3 }));
    const vidro = new THREE.Mesh(new THREE.CircleGeometry(2.1, 60),
      new THREE.MeshStandardMaterial({ color: 0xd8ccf5, metalness: 0.95, roughness: 0.08, emissive: 0x2a1a4d }));
    vidro.position.z = 0.03; espelho.add(moldura, vidro);
    espelho.position.set(0, 2.7, -12); scene.add(espelho);
    // Grades que viram névoa ao afastar
    const grades: THREE.Mesh[] = [];
    const matGrade = new THREE.MeshStandardMaterial({ color: 0x3a3a44, metalness: 0.7, roughness: 0.4, transparent: true, opacity: 0 });
    for (let i = -6; i <= 6; i++) {
      const g = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 7, 8), matGrade);
      g.position.set(i * 0.85, 3.5, -8); scene.add(g); grades.push(g);
    }
    const travessa = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 11, 8), matGrade);
    travessa.rotation.z = Math.PI / 2; travessa.position.set(0, 5.4, -8); scene.add(travessa); grades.push(travessa);
    // Árvore e partículas
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 4.5, 10),
      new THREE.MeshStandardMaterial({ color: 0x5a3d28, roughness: 1 }));
    tronco.position.set(7.5, 2.25, -16); scene.add(tronco);
    const copa = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 16),
      new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 0.9 }));
    copa.position.set(7.5, 6, -16); scene.add(copa);
    const n = 500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i*3] = (Math.random()-0.5)*24; pos[i*3+1] = Math.random()*8; pos[i*3+2] = 8-Math.random()*50; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xf2d492, size: 0.08, transparent: true, opacity: 0.75 })));

    const jogador = new THREE.Group(); scene.add(jogador);
    const rig = createDoutorRig(jogador, mount, "prisao-interior");
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }));
    sombra.rotation.x = -Math.PI/2; sombra.position.y = 0.03; jogador.add(sombra);

    const teclas = new Set<string>();
    const kd = (e: KeyboardEvent) => teclas.add(e.key.toLowerCase());
    const ku = (e: KeyboardEvent) => teclas.delete(e.key.toLowerCase());
    addEventListener("keydown", kd); addEventListener("keyup", ku);

    let raf = 0; const relogio = new THREE.Clock(); let zAnterior = 6; let passosContados = 0;
    const animar = () => {
      raf = requestAnimationFrame(animar);
      const dt = Math.min(relogio.getDelta(), 0.05); const t = relogio.elapsedTime;
      let mx = joyRef.current.x, mz = joyRef.current.y;
      if (teclas.has("a") || teclas.has("arrowleft")) mx -= 1;
      if (teclas.has("d") || teclas.has("arrowright")) mx += 1;
      if (teclas.has("w") || teclas.has("arrowup")) mz -= 1;
      if (teclas.has("s") || teclas.has("arrowdown")) mz += 1;
      const p = posRef.current;
      p.x = THREE.MathUtils.clamp(p.x + mx * dt * 4.2, -5.5, 5.5);
      p.z = THREE.MathUtils.clamp(p.z + mz * dt * 4.2, -6.5, 12);
      const move = Math.abs(mx) + Math.abs(mz) > 0.05;
      jogador.position.set(p.x, move ? Math.abs(Math.sin(t * 8)) * 0.07 : 0, p.z);
      if (move) jogador.rotation.y = Math.atan2(mx, mz) + Math.PI;
      rig.frame({ dt, x: p.x, z: p.z, moving: move, paused: false, reducedMotion: false,
        phase: move ? "explorar" : "dialogo", target: null, camera: camera.position });
      const camAlvo = new THREE.Vector3(p.x * 0.55, 4.2, p.z + 9.5);
      camera.position.lerp(camAlvo, 0.05);
      camera.lookAt(p.x * 0.7, 2, p.z - 7);
      espelho.rotation.y = Math.sin(t * 0.4) * 0.06;
      // Mecânica central: afastar-se dissolve as grades
      const distancia = THREE.MathUtils.clamp((p.z + 2) / 10, 0, 1);
      const cenaAtual = cenaRef.current;
      const opacidade = cenaAtual === "chegada" ? 0
        : cenaAtual === "juiz" ? Math.min(1, matGrade.opacity + dt * 0.5)
        : Math.max(0, 1 - distancia * 1.25);
      matGrade.opacity = opacidade;
      matGrade.color.setHSL(0.66, 0.08, 0.16 + distancia * 0.4);
      estrada.visible = opacidade < 0.35 && cenaAtual !== "chegada" && cenaAtual !== "juiz";
      luzEspelho.intensity = 20 + distancia * 50;
      if (cenaAtual === "perspectiva" && p.z - zAnterior > 1.6 && passosContados < 3) {
        passosContados++; zAnterior = p.z; setPassos(passosContados);
        if (passosContados >= 3) setTimeout(() => setCena("voz"), 900);
      }
      renderer.render(scene, camera);
    };
    animar();
    const onResize = () => { camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight); };
    addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", onResize); removeEventListener("keydown", kd); removeEventListener("keyup", ku); rig.dispose(); renderer.dispose(); mount.removeChild(renderer.domElement); };
  }, []);

  const joy = (e: React.TouchEvent) => {
    const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const t = e.touches[0];
    let dx = (t.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let dy = (t.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
    joyRef.current = { x: dx, y: dy };
  };
  const texto = cena === "chegada"
    ? "Existem palavras que chegam tão cedo à nossa história que, quando crescemos, já não sabemos distinguir quem as pronunciou de quem acreditamos ser."
    : cena === "juiz" ? "Riram de você uma vez. Vão rir novamente. Guarde esse papel."
    : cena === "perspectiva" ? "Talvez você esteja perto demais daquilo que está tentando compreender. Experimente dar um passo para trás."
    : cena === "voz" ? "Se você pudesse dizer alguma coisa àquele menino que um dia acreditou nas palavras dos outros, o que diria?"
    : "Escolha um pequeno gesto para experimentar fora do jogo.";

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#2b1a33] text-[#f2e8d5]">
      <div ref={mountRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] text-xs uppercase tracking-[0.25em] text-amber-200">
        <Link to="/padh-games" className="pointer-events-auto rounded-full bg-black/45 px-3 py-2">Sair</Link>
        <span>A Cicatriz Invisível</span><Link className="pointer-events-auto rounded-full bg-black/50 px-3 py-3" to="/padh-games/e-se">E se…?</Link>
      </div>
      <div onTouchStart={joy} onTouchMove={joy} onTouchEnd={() => { joyRef.current = { x: 0, y: 0 }; }}
        className="absolute bottom-56 left-4 flex h-28 w-28 items-center justify-center rounded-full border border-white/40 bg-white/10 text-[10px] uppercase tracking-widest backdrop-blur sm:hidden">mover</div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#170d28] via-[#170d28]/94 to-transparent px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-10">
        <div className="mx-auto max-w-xl">
          {cena === "chegada" && <><p className="text-xs uppercase tracking-[0.3em] text-amber-300">Doutor Poesia</p>
            <h1 className="mt-2 font-serif text-2xl italic leading-snug">“{texto}”</h1>
            <p className="mt-2 text-sm text-[#e8e0f5]">Caminhe até o espelho com o círculo de movimento ou as setas.</p>
            <button onClick={() => setCena("juiz")} className="mt-4 min-h-[58px] w-full animate-pulse rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Chegar ao espelho</button></>}
          {cena === "juiz" && <><p className="text-xs uppercase tracking-[0.3em] text-red-300">O Juiz</p>
            <h1 className="mt-2 font-serif text-2xl italic leading-snug">“{texto}”</h1>
            <p className="mt-2 text-sm text-[#e8e0f5]">As grades estão surgindo entre você e o espelho.</p>
            <button onClick={() => setCena("perspectiva")} className="mt-4 min-h-[58px] w-full animate-pulse rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Ouvir o Doutor Poesia</button></>}
          {cena === "perspectiva" && <><p className="text-xs uppercase tracking-[0.3em] text-amber-300">Doutor Poesia</p>
            <h1 className="mt-2 font-serif text-2xl italic leading-snug">“{texto}”</h1>
            <p className="mt-2 text-base text-amber-100">Dê três passos para trás com o círculo de movimento. {passos}/3</p></>}
          {cena === "voz" && <><p className="text-xs uppercase tracking-[0.3em] text-amber-300">Doutor Poesia</p>
            <h1 className="mt-2 font-serif text-2xl italic leading-snug">“{texto}”</h1>
            <textarea value={resposta} onChange={e => setResposta(e.target.value)} rows={2}
              placeholder="Escreva, fale com o Doutor abaixo, ou permaneça em silêncio."
              className="mt-3 w-full rounded-2xl border border-amber-200/40 bg-black/45 p-4 text-base outline-none" />
            <button onClick={() => setCena("gesto")} className="mt-3 min-h-[58px] w-full rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">Seguir</button></>}
          {cena === "gesto" && <><h1 className="mt-2 font-serif text-2xl leading-snug">{texto}</h1>
            <div className="mt-4 flex flex-col gap-3">
              {["Dar um passo para trás antes de responder", "Escrever um verso meu hoje", "Abrir uma porta que venho adiando"].map(g =>
                <button key={g} onClick={() => setCena("fim")} className="min-h-[58px] w-full rounded-2xl border border-amber-200/50 bg-black/50 px-5 text-left text-base">{g}</button>)}
            </div></>}
          {cena === "fim" && <><h1 className="mt-2 font-serif text-3xl leading-tight">A estrada estava escondida. Agora você a vê.</h1>
            <p className="mt-3 text-base text-[#e8e0f5]">Você atravessou o prólogo. O próximo episódio é O Despertar.</p>
            <Link to="/padh-games/batalha-invisivel" className="mt-5 flex min-h-[58px] w-full items-center justify-center rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Jogar O Despertar</Link><Link className="block py-3 text-center text-amber-200 underline" to="/padh-games/e-se?historia=completa">Conhecer a história do menino</Link></>}
          <div className="mt-4"><GameJarvisControls context={{ game: "batalha-interior", route: "/padh-games/cicatriz-invisivel", roomId: "hall", roomTitle: "A Cicatriz Invisível", stage: cena, stageTitle: "Prólogo", text: texto }} /></div>
        </div>
      </div>
    </main>
  );
}
