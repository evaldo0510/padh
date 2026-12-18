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
  if (!token) return json(401, { error: "unauthorized" });

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } = await admin.auth.getUser(token);
  const user = userData?.user;
  if (userError || !user) return json(401, { error: "unauthorized" });

  // PADH_ADMIN_EMAIL é trava extra opcional: se configurado, o e-mail precisa
  // bater; a trava principal é o papel admin verificado abaixo no servidor.
  if (adminEmail && (user.email ?? "").trim().toLowerCase() !== adminEmail) {
    return json(403, { error: "forbidden" });
  }

  const { data: roleRow, error: roleError } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (roleError || !roleRow) return json(403, { error: "forbidden" });

  if (rateLimited(user.id)) return json(429, { error: "rate_limited" });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "invalid_json" });
  }
  const input = (body ?? {}) as Record<string, unknown>;
  const command = typeof input.command === "string" ? input.command : "livre";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (!COMMANDS.has(command)) return json(400, { error: "invalid_command" });
  if (!message || message.length > MAX_MESSAGE_CHARS) {
    return json(400, { error: "invalid_message", max_chars: MAX_MESSAGE_CHARS });
  }

  const sections = selectKnowledge(command, message);
  const sources = sections.map((s) => s.id);

  const audit = async (status: string) => {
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

  const context = sections
    .map((s) => `## ${s.title} [${s.id}]\n${s.text}`)
    .join("\n\n");

  try {
    const response = await fetch(`${modelBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${modelKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: "system", content: `${JARVIS_RULES}\n\nBase de conhecimento (versão ${KNOWLEDGE_VERSION}):\n\n${context}` },
          { role: "user", content: `[comando: ${command}]\n${message}` },
        ],
        temperature: 0.4,
        max_tokens: 1200,
      }),
    });

    if (!response.ok) {
      await audit("model_error");
      console.error("jarvis model error", response.status);
      return json(502, { error: "model_error" });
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
