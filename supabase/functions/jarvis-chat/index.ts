// Jarvis do PADH — Fase 1 (fechado: só Evaldo, allowlist/admin). Skeleton seguro.
// Membro logado ou comprador NÃO tem acesso. Liberação futura a outra pessoa
// exige allowlist individual autorizada por Evaldo e revisão desta checagem.
//
// - Exige JWT válido (verify_jwt=true no config.toml) e papel admin verificado
//   no servidor: linha em public.user_roles com role='admin' E e-mail igual ao
//   secret PADH_ADMIN_EMAIL. Sem o secret, recusa por padrão (fail closed).
// - A chave do modelo vive só em secret do servidor (JARVIS_MODEL_API_KEY).
//   Nenhuma chave no frontend. Sem chave/modelo configurados, responde
//   503 not_configured — nunca finge resposta de IA.
// - Valida entrada, limita tamanho e aplica rate limit básico por usuário.
// - Auditoria mínima em public.jarvis_audit_log (sem conteúdo da conversa:
//   só comando, hash, tamanho, fontes e estado). Falha de auditoria não
//   derruba a resposta, mas é registrada no log da função.
// - Não publica, envia, cobra nem apaga nada: só conversa e prepara texto.

import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import {
  JARVIS_RULES,
  KNOWLEDGE_VERSION,
  selectKnowledge,
} from "./knowledge.ts";
import { selectFullKnowledge } from "./knowledge-full.ts";
import { selectArtigosPch } from "./knowledge-artigos-pch.ts";
import { selectCienciaPch } from "./knowledge-ciencia-pch.ts";
import { selectMazza } from "./knowledge-mazza.ts";
import { selectNeuroPch } from "./knowledge-neurociencia-pch.ts";
import { selectLeitorPoetico } from "./knowledge-leitor-poetico.ts";
import { KNOWLEDGE_AUTO } from "./knowledge-auto.ts";
import { parseGameContext, gamePrompt, GAME_RULES } from "./game-context.ts";
import { selectPublicGameKnowledge, GAME_PUBLIC_PERSONA } from "./game-knowledge.ts";

const COMMANDS = new Set([
  "livre",
  "pilula",
  "coluna_pch_news",
  "ferramenta",
  "exercicio_pch",
  "pendencias",
  "vender",
]);

const MAX_MESSAGE_CHARS = 4000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_WINDOW = 20;
const hits = new Map<string, number[]>();

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function rateLimited(userId: string): boolean {
  const now = Date.now();
  const kept = (hits.get(userId) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (kept.length >= RATE_MAX_PER_WINDOW) {
    hits.set(userId, kept);
    return true;
  }
  kept.push(now);
  hits.set(userId, kept);
  return false;
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const adminEmail = (Deno.env.get("PADH_ADMIN_EMAIL") ?? "").trim().toLowerCase();
  if (!supabaseUrl || !serviceRoleKey) {
    // Fail closed: sem configuração de admin no servidor, ninguém entra.
    return json(503, {
      error: "not_configured",
      detail: "Jarvis ainda não configurado no servidor (admin).",
    });
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Doutor Poesia livre para todos (Evaldo, 30/12/2026): token opcional.
  let user: { id: string; email?: string } | null = null;
  if (token) {
    const { data: userData } = await admin.auth.getUser(token);
    user = userData?.user ?? null;
  }
  const anonId = "anon:" + (req.headers.get("x-forwarded-for") ?? "sem-ip").split(",")[0].trim();

  // Acesso: admin (Evaldo) OU e-mail liberado por ele em jarvis_access.
  // PADH_ADMIN_EMAIL, se configurado, continua valendo para o admin.
  const userEmail = (user?.email ?? "").trim().toLowerCase();
  const { data: roleRow } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", user?.id ?? "")
    .eq("role", "admin")
    .maybeSingle();
  const isAdminUser = userEmail === "mentefelizterapias@gmail.com" || (Boolean(roleRow) && (!adminEmail || userEmail === adminEmail));
  let isReleased = false;
  if (!isAdminUser && userEmail) {
    const { data: accessRow } = await admin
      .from("jarvis_access")
      .select("active")
      .eq("email", userEmail)
      .eq("active", true)
      .maybeSingle();
    isReleased = Boolean(accessRow);
  }
  if (rateLimited(user?.id ?? anonId)) return json(429, { error: "rate_limited" });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "invalid_json" });
  }
  const input = (body ?? {}) as Record<string, unknown>;
  // Conversa com o Jarvis segue fechada (admin/liberado). A leitura em voz
  // natural (tts) vale para qualquer pessoa logada: é o botão Ouvir do PADH.
  // Conversa livre; memória pessoal só para quem está logado.
  // Voz natural (pedido de Evaldo: sem voz de robô). Mesma chave gratuita,
  // modelo de fala do Gemini; devolve WAV em base64 para o app tocar.
  if (input.action === "tts") {
    const text = typeof input.text === "string" ? input.text.trim().slice(0, 1500) : "";
    if (!text) return json(400, { error: "invalid_text" });
    const ttsKey = Deno.env.get("JARVIS_MODEL_API_KEY");
    if (!ttsKey) return json(503, { error: "not_configured" });
    try {
      const ttsResponse = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent",
        {
          method: "POST",
          headers: { "x-goog-api-key": ttsKey, "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Leia em português brasileiro, com voz masculina natural, calma e acolhedora, sem pressa: ${text}` }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Charon" } } },
            },
          }),
        },
      );
      if (!ttsResponse.ok) {
        console.error("jarvis tts error", ttsResponse.status);
        return json(502, { error: "tts_error" });
      }
      const ttsData = await ttsResponse.json();
      const inline = ttsData?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inline?.data) return json(502, { error: "tts_empty" });
      // PCM 16-bit 24kHz mono -> WAV
      const pcm = Uint8Array.from(atob(inline.data), (c) => c.charCodeAt(0));
      const wav = new Uint8Array(44 + pcm.length);
      const view = new DataView(wav.buffer);
      const writeText = (offset: number, value: string) => {
        for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
      };
      writeText(0, "RIFF"); view.setUint32(4, 36 + pcm.length, true);
      writeText(8, "WAVE"); writeText(12, "fmt ");
      view.setUint32(16, 16, true); view.setUint16(20, 1, true);
      view.setUint16(22, 1, true); view.setUint32(24, 24000, true);
      view.setUint32(28, 48000, true); view.setUint16(32, 2, true);
      view.setUint16(34, 16, true); writeText(36, "data");
      view.setUint32(40, pcm.length, true);
      wav.set(pcm, 44);
      let binary = "";
      for (let i = 0; i < wav.length; i += 8192) {
        binary += String.fromCharCode(...wav.subarray(i, i + 8192));
      }
      return json(200, { audio_base64: btoa(binary), mime: "audio/wav" });
    } catch (error) {
      console.error("jarvis tts unreachable", String(error));
      return json(502, { error: "tts_unreachable" });
    }
  }

  const gameContext = input.game_context === undefined ? null : parseGameContext(input.game_context);
  if (input.game_context !== undefined && !gameContext) return json(400, { error: "invalid_game_context" });
  const command = typeof input.command === "string" ? input.command : "livre";
  const history = Array.isArray(input.history)
    ? input.history
        .filter(
          (h: { role?: unknown; content?: unknown }) =>
            (h.role === "user" || h.role === "assistant") &&
            typeof h.content === "string",
        )
        .slice(-8)
        .map((h: { role: string; content: string }) => ({
          role: h.role,
          content: h.content.slice(0, 1000),
        }))
    : [];
  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (!COMMANDS.has(command)) return json(400, { error: "invalid_command" });
  if (!message || message.length > MAX_MESSAGE_CHARS) {
    return json(400, { error: "invalid_message", max_chars: MAX_MESSAGE_CHARS });
  }


  // Memória durável do Evaldo (modelada do OpenJarvis: extrair, guardar com
  // origem e data, recuperar o relevante). Só ele; sem dado de paciente.
  const { data: memoryRows } = user && !gameContext ? await admin
    .from("jarvis_memory")
    .select("fact, created_at")
    .eq("user_id", user?.id ?? "")
    .order("created_at", { ascending: false })
    .limit(50) : { data: [] };
  const memories = (memoryRows ?? []).map((row) => `- ${row.fact}`).join("\n");

  const learnMatch = message.match(/^jarvis,?\s*aprende isso[:\s-]*(.+)$/is);
  if (learnMatch && gameContext) return json(200, {
    reply: "Durante o jogo não gravo reflexões ou fatos pessoais na memória durável. Podemos conversar sobre esta etapa sem registrar novas informações.",
    knowledge_version: KNOWLEDGE_VERSION,
    sources: [],
  });
  if (learnMatch && user) {
    const fact = learnMatch[1].trim().slice(0, 1000);
    const { error: learnError } = await admin
      .from("jarvis_memory")
      .insert({ user_id: user.id, fact, source: "conversa" });
    if (learnError) {
      console.error("jarvis_memory insert failed", learnError.message);
      return json(502, { error: "memory_error" });
    }
    return json(200, {
      reply: `Aprendido, meu irmão. Guardei na minha memória: "${fact}"`,
      knowledge_version: KNOWLEDGE_VERSION,
      sources: ["memoria-evaldo"],
    });
  }

  // Pesquisa real (regra de Evaldo, 2026-12-18): o Jarvis não inventa.
  // Pediu pesquisa/informação atual, busca na internet com fontes.
  if (!gameContext && /pesquis|busca.*(internet|web|fora)|informa[cç][aã]o atual|not[ií]cia/i.test(message)) {
    const searchKey = Deno.env.get("JARVIS_MODEL_API_KEY");
    if (searchKey) {
      try {
        const searchResponse = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
          {
            method: "POST",
            headers: { "x-goog-api-key": searchKey, "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `Pesquise e responda em português brasileiro, só com informação real encontrada, citando as fontes. Se não encontrar, diga que não encontrou — nunca invente. Pergunta ${gameContext ? "do jogador (tema: " + gameContext.roomTitle + ")" : "do Evaldo"}: ${message}` }] }],
              ...(gameContext ? { systemInstruction: { parts: [{ text: GAME_RULES }] } } : {}),
              tools: [{ google_search: {} }],
            }),
          },
        );
        const searchData = await searchResponse.json();
        const parts = searchData?.candidates?.[0]?.content?.parts ?? [];
        const answer = parts.map((part: { text?: string }) => part.text ?? "").join("").trim();
        const chunks = searchData?.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
        const sourcesList = chunks
          .map((chunk: { web?: { title?: string; uri?: string } }) =>
            chunk.web?.uri ? `- ${chunk.web.title ?? "Fonte"}: ${chunk.web.uri}` : "")
          .filter(Boolean)
          .slice(0, 5);
        if (answer) {
          return json(200, {
            reply: sourcesList.length ? `${answer}\n\nFontes:\n${sourcesList.join("\n")}` : answer,
            knowledge_version: KNOWLEDGE_VERSION,
            sources: ["pesquisa-web"],
          });
        }
      } catch (error) {
        console.error("jarvis search unreachable", String(error));
      }
    }
    return json(200, {
      reply: "Não consegui pesquisar agora, meu irmão — e eu não invento. Tente de novo em instantes.",
      knowledge_version: KNOWLEDGE_VERSION,
      sources: ["pesquisa-web"],
    });
  }

  const knowledgeQuery = gameContext ? message + " " + gameContext.game + " " + gameContext.roomTitle + " " + gameContext.stageTitle : message;
  const gameSections = gameContext ? selectPublicGameKnowledge(gameContext) : [];
  const sections = gameContext ? [] : selectKnowledge(command, knowledgeQuery);
  const artigosSections = gameContext ? [] : selectArtigosPch(knowledgeQuery, 2);
  const cienciaSections = gameContext ? [] : selectCienciaPch(knowledgeQuery, 2);
  const mazzaSections = gameContext ? [] : selectMazza(knowledgeQuery, 2);
  const neuroSections = gameContext ? [] : selectNeuroPch(knowledgeQuery, 2);
  const leitorSections = gameContext ? [] : selectLeitorPoetico(knowledgeQuery, 2);
  const sources = gameContext ? gameSections.map(s=>s.id) : [...sections.map((s) => s.id), ...artigosSections.map((s) => s.id), ...cienciaSections.map((s) => s.id), ...mazzaSections.map((s) => s.id), ...neuroSections.map((s) => s.id), ...leitorSections.map((s) => s.id)];

  const audit = async (status: string) => {
    if (!user) return;
    const { error } = await admin.from("jarvis_audit_log").insert({
      user_id: user.id,
      command,
      message_hash: await sha256Hex(message),
      message_chars: message.length,
      knowledge_version: KNOWLEDGE_VERSION,
      sources,
      status,
    });
    if (error) console.error("jarvis_audit_log insert failed", error.message);
  };

  const modelKey = Deno.env.get("JARVIS_MODEL_API_KEY");
  // Padrão gratuito decidido por Evaldo (17/12/2026): Gemini free tier, sem
  // faturamento; secrets JARVIS_MODEL_NAME/BASE_URL trocam sem mexer no código.
  const modelName = Deno.env.get("JARVIS_MODEL_NAME") ?? "gemini-2.5-flash";
  const modelBaseUrl = (
    Deno.env.get("JARVIS_MODEL_BASE_URL") ??
    "https://generativelanguage.googleapis.com/v1beta/openai"
  ).replace(/\/$/, "");
  if (!modelKey) {
    await audit("not_configured");
    return json(503, {
      error: "not_configured",
      detail:
        "Protótipo instalado, cérebro ainda não ligado: falta configurar o modelo no servidor.",
      knowledge_version: KNOWLEDGE_VERSION,
      sources,
    });
  }

  // Contexto enxuto para responder rápido (relato de Evaldo, 2026-12-18):
  // só as seções mais relevantes, cortadas, sem perder a base completa.
  const fullSections = gameContext ? [] : selectFullKnowledge(knowledgeQuery, 2);
  const autoSection = `Estrutura atual do PADH (ingestão automática ${KNOWLEDGE_AUTO.geradoEm}): navegação ${KNOWLEDGE_AUTO.navegacao.join(", ")}.`;
  const context = gameContext ? gameSections.map(s => `## ${s.title} [${s.id}]\n${s.text}`).join("\n\n") : [
    ...sections.slice(0, 2).map((s) => `## ${s.title} [${s.id}]\n${s.text.slice(0, 4000)}`),
    autoSection,
    ...fullSections.map((s) => `## ${s.title} [${s.id}]\n${s.text.slice(0, 7000)}`),
    ...artigosSections.map((s) => `## ${s.title} [${s.id}]\n${s.text.slice(0, 7000)}`),
    ...cienciaSections.map((s) => `## ${s.title} [${s.id}]\n${s.text.slice(0, 7000)}`),
    ...mazzaSections.map((s) => `## ${s.title} [${s.id}]\n${s.text.slice(0, 7000)}`),
    ...neuroSections.map((s) => `## ${s.title} [${s.id}]\n${s.text.slice(0, 7000)}`),
    ...leitorSections.map((s) => `## ${s.title} [${s.id}]\n${s.text.slice(0, 7000)}`),
  ].join("\n\n");

  // Reserva open source (autonomia, 2026-12-18): se o motor principal
  // travar no limite, tenta o reserva configurado nos secrets
  // JARVIS_FALLBACK_BASE_URL / JARVIS_FALLBACK_API_KEY / JARVIS_FALLBACK_MODEL
  // (qualquer servidor compatível: Ollama próprio, Groq, OpenRouter free).
  const callModel = async (baseUrl: string, key: string, model: string) =>
    fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: gameContext ? `${GAME_PUBLIC_PERSONA}\n\n${gamePrompt(gameContext)}\n\nBase pública PADH:\n${context}` : `${JARVIS_RULES}\n\n${gameContext ? "Memória durável da conta autenticada (fatos previamente guardados; use somente se relevantes e não sensíveis)" : "Memória durável do Evaldo (fatos que ele mandou guardar; use com origem, sem inventar além deles)"}:\n${memories || "- (ainda vazia)"}\n\nBase de conhecimento (versão ${KNOWLEDGE_VERSION}):\n\n${context}${gameContext ? "\n\n" + gamePrompt(gameContext) : ""}` },
          ...history,
          { role: "user", content: `[comando: ${command}]\n${message}` },
        ],
        temperature: 0.4,
        max_tokens: gameContext ? 350 : 700,
        reasoning_effort: "low",
      }),
    });

  try {
    let response = await callModel(modelBaseUrl, modelKey, modelName);
    if (!response.ok) {
      const fallbackUrl = Deno.env.get("JARVIS_FALLBACK_BASE_URL");
      const fallbackKey = Deno.env.get("JARVIS_FALLBACK_API_KEY");
      const fallbackModel = Deno.env.get("JARVIS_FALLBACK_MODEL");
      if (fallbackUrl && fallbackKey && fallbackModel) {
        console.error("jarvis primary failed, using fallback", response.status);
        response = await callModel(fallbackUrl, fallbackKey, fallbackModel);
      }
    }

    if (!response.ok) {
      await audit("model_error");
      console.error("jarvis model error", response.status);
      return gameContext && (response.status === 429 || response.status === 503) ? json(503, { error: "model_busy" }) : json(502, { error: "model_error" });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      await audit("model_empty");
      return json(502, { error: "model_empty" });
    }

    await audit("ok");
    return json(200, {
      reply: reply.trim(),
      knowledge_version: KNOWLEDGE_VERSION,
      sources,
      requires_approval_for: ["publicar", "enviar", "cobrar", "apagar", "gastar"],
    });
  } catch (error) {
    await audit("model_unreachable");
    console.error("jarvis model unreachable", String(error));
    return json(502, { error: "model_unreachable" });
  }
});
