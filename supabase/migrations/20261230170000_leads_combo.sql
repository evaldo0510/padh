create table if not exists public.leads_combo (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  email text not null check (position('@' in email) > 1),
  telefone text,
  interesse text,
  mensagem text,
  created_at timestamptz not null default now()
);
alter table public.leads_combo enable row level security;
drop policy if exists "leads_combo_insert_public" on public.leads_combo;
create policy "leads_combo_insert_public" on public.leads_combo for insert to anon, authenticated with check (true);
drop policy if exists "leads_combo_admin_select" on public.leads_combo;
create policy "leads_combo_admin_select" on public.leads_combo for select to authenticated using (public.has_role(auth.uid(), 'admin'));
grant insert on public.leads_combo to anon, authenticated;
grant select on public.leads_combo to authenticated;
grant all on public.leads_combo to service_role;
