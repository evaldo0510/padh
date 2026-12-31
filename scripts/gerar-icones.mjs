// Gera os ícones oficiais do PADH a partir dos arquivos .b64 versionados.
// A logo oficial (escolha de Evaldo, 2026-12-18) é a pena dourada que forma o P.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const origem = join(process.cwd(), "assets", "logo");
const destino = join(process.cwd(), "public");
for (const arquivo of readdirSync(origem)) {
  if (!arquivo.endsWith(".png.b64")) continue;
  const nome = arquivo.replace(/\.b64$/, "");
  const conteudo = readFileSync(join(origem, arquivo), "utf8").trim();
  writeFileSync(join(destino, nome), Buffer.from(conteudo, "base64"));
  console.log(`ícone gerado: public/${nome}`);
}

// Imagens internas sensoriais (Evaldo, 2026-12-18): mesmo mecanismo .b64.
import { mkdirSync, existsSync } from "node:fs";
const origemImagens = join(process.cwd(), "assets", "imagens");
const destinoImagens = join(process.cwd(), "public", "imagens");
if (existsSync(origemImagens)) {
  mkdirSync(destinoImagens, { recursive: true });
  for (const arquivo of readdirSync(origemImagens)) {
    if (!arquivo.endsWith(".b64")) continue;
    const nome = arquivo.replace(/\.b64$/, "");
    const conteudo = readFileSync(join(origemImagens, arquivo), "utf8").trim();
    writeFileSync(join(destinoImagens, nome), Buffer.from(conteudo, "base64"));
    console.log(`imagem gerada: public/imagens/${nome}`);
  }
}

// Arte do PADH Games (Parte 3, GPT): mesmo mecanismo .b64.
for (const sub of ["textures", "covers"]) {
  const origemArte = join(process.cwd(), "assets", "padh-games-art", sub);
  const destinoArte = join(process.cwd(), "public", "padh-games", "art", sub);
  if (!existsSync(origemArte)) continue;
  mkdirSync(destinoArte, { recursive: true });
  for (const arquivo of readdirSync(origemArte)) {
    if (!arquivo.endsWith(".b64")) continue;
    const nome = arquivo.replace(/\.b64$/, "");
    const conteudo = readFileSync(join(origemArte, arquivo), "utf8").trim();
    writeFileSync(join(destinoArte, nome), Buffer.from(conteudo, "base64"));
    console.log(`arte gerada: public/padh-games/art/${sub}/${nome}`);
  }
}
