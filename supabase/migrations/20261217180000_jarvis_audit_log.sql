-- Jarvis do PADH (Fase 1) — auditoria mínima das conversas do admin.
-- Guarda quem pediu, quando, comando, fontes e estado.
-- NÃO guarda o conteúdo da conversa (só hash e tamanho) nem dado de
-- cliente/paciente. Escrita apenas pela Edge Function via service_role.
-- Não aplicar em produção sem homologação de Evaldo.

CREATE TABLE IF NOT EXISTS public.jarvis_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  command text NOT NULL CHECK (
    command IN (
      'livre',
      'pilula',
      'coluna_pch_news',
      'ferramenta',
      'exercicio_pch',
      'pendencias',
      'vender'
    )
  ),
  message_hash text NOT NULL CHECK (char_length(message_hash) = 64),
  message_chars integer NOT NULL CHECK (message_chars BETWEEN 1 AND 4000),
  knowledge_version text NOT NULL,
  sources text[] NOT NULL DEFAULT '{}',
  status text NOT NULL CHECK (
    status IN ('ok', 'not_configured', 'model_error', 'model_empty', 'model_unreachable')
  ),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS jarvis_audit_log_user_created_idx
  ON public.jarvis_audit_log (user_id, created_at DESC);

ALTER TABLE public.jarvis_audit_log ENABLE ROW LEVEL SECURITY;

-- Leitura: somente admin (mesma guarda has_role do restante do PADH).
DROP POLICY IF EXISTS "jarvis_audit_log_admin_select" ON public.jarvis_audit_log;
CREATE POLICY "jarvis_audit_log_admin_select"
  ON public.jarvis_audit_log
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Sem políticas de INSERT/UPDATE/DELETE para authenticated/anon:
-- escrita só via service_role na Edge Function jarvis-chat.
REVOKE ALL ON public.jarvis_audit_log FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.jarvis_audit_log TO authenticated;
GRANT ALL ON public.jarvis_audit_log TO service_role;

COMMENT ON TABLE public.jarvis_audit_log IS
  'Auditoria mínima do Jarvis do PADH (Fase 1 admin). Sem conteúdo de conversa nem dado sensível.';
