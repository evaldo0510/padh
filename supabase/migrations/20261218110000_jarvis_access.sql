-- Liberação individual do Jarvis por Evaldo (2026-12-18): ele cadastra o
-- e-mail (e WhatsApp, se quiser) da pessoa no painel admin; só e-mail ativo
-- nesta lista conversa com o Jarvis. Admin continua só o dele.
create table if not exists public.jarvis_access (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (position('@' in email) > 1),
  name text,
  whatsapp text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.jarvis_access enable row level security;
drop policy if exists "jarvis_access_admin_all" on public.jarvis_access;
create policy "jarvis_access_admin_all" on public.jarvis_access
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));
drop policy if exists "jarvis_access_select_own" on public.jarvis_access;
create policy "jarvis_access_select_own" on public.jarvis_access
  for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) and active);
grant select, insert, update, delete on public.jarvis_access to authenticated;
grant all on public.jarvis_access to service_role;
