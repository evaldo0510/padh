// Ingestão automática: a base do Jarvis acompanha o conteúdo do PADH.
// Lê navegação e ferramentas do código e gera knowledge-auto.ts.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const ler = (p) => { try { return readFileSync(join(process.cwd(), p), "utf8"); } catch { return ""; } };
const nav = ler("src/lib/navigation.ts");
const ferr = ler("src/pages/ferramentas/FerramentasIndex.tsx");
const titulos = [...nav.matchAll(/label:\s*"([^"]+)"/g)].map((m) => m[1]);
const ferramentas = [...ferr.matchAll(/label:\s*"([^"]+)"/g)].map((m) => m[1]);
const conteudo = `// Gerado por scripts/gerar-base-jarvis.mjs — não editar à mão.
export const KNOWLEDGE_AUTO = ${JSON.stringify({ geradoEm: new Date().toISOString(), navegacao: [...new Set(titulos)], ferramentas: [...new Set(ferramentas)] }, null, 2)};
`;
writeFileSync(join(process.cwd(), "supabase/functions/jarvis-chat/knowledge-auto.ts"), conteudo);
console.log("base automática do Jarvis gerada");
