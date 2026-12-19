-- Caixa: cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar de novo sem perder dados.
create table if not exists public.documentos (
  user_id uuid not null default auth.uid() references auth.users(id),
  id text not null,
  data jsonb not null,
  atualizado timestamptz not null default now(),
  primary key (user_id, id)
);
create table if not exists public.documentos_historico (
  seq bigint generated always as identity primary key,
  user_id uuid not null,
  id text not null,
  data jsonb not null,
  trocado_em timestamptz not null default now()
);
alter table public.documentos enable row level security;
alter table public.documentos_historico enable row level security;

drop policy if exists ler on public.documentos;
create policy ler on public.documentos for select using (auth.uid() = user_id);
drop policy if exists criar on public.documentos;
create policy criar on public.documentos for insert with check (auth.uid() = user_id);
drop policy if exists alterar on public.documentos;
create policy alterar on public.documentos for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- Sem regra de exclusão: o aplicativo não consegue apagar linhas.

drop policy if exists ler_historico on public.documentos_historico;
create policy ler_historico on public.documentos_historico for select using (auth.uid() = user_id);

-- Guarda a versão anterior a cada alteração (últimas 30 por mês de lançamentos).
create or replace function public.guardar_versao() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into documentos_historico (user_id, id, data) values (old.user_id, old.id, old.data);
  delete from documentos_historico where seq in (
    select seq from documentos_historico where user_id = old.user_id and id = old.id order by seq desc offset 30);
  return new;
end $$;
drop trigger if exists versao on public.documentos;
create trigger versao before update on public.documentos for each row execute function public.guardar_versao();

grant select, insert, update on public.documentos to authenticated;
grant select on public.documentos_historico to authenticated;

-- ---- Etapa 2: manter ativo e excluir a própria conta (LGPD) ----
create or replace function public.ping() returns timestamptz
language sql stable security invoker set search_path = '' as $$ select now() $$;
revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;

create or replace function public.apagar_minha_conta() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated'; end if;
  delete from public.documentos_historico where user_id = uid;
  delete from public.documentos where user_id = uid;
  delete from auth.users where id = uid;
end $$;
revoke all on function public.apagar_minha_conta() from public, anon;
grant execute on function public.apagar_minha_conta() to authenticated;

-- ---- Etapa 3: exclusão de usuários, backup semanal e avisos no celular ----
-- (já aplicado no projeto; as chaves de envio dos avisos ficam só no banco, nunca neste arquivo)
alter table public.documentos drop constraint if exists documentos_user_id_fkey;
alter table public.documentos add constraint documentos_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.documentos_historico drop constraint if exists documentos_historico_user_id_fkey;
alter table public.documentos_historico add constraint documentos_historico_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;

create table if not exists public.backup_semanal (
  user_id uuid not null references auth.users(id) on delete cascade,
  semana date not null, dados jsonb not null, criado timestamptz not null default now(),
  primary key (user_id, semana));
alter table public.backup_semanal enable row level security;
drop policy if exists ler_backup on public.backup_semanal;
create policy ler_backup on public.backup_semanal for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.backup_semanal from anon, authenticated;
grant select on public.backup_semanal to authenticated;
create or replace function public.fazer_backup_semanal() returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.backup_semanal (user_id, semana, dados)
    select user_id, current_date, jsonb_object_agg(id, data) from public.documentos group by user_id
    on conflict (user_id, semana) do update set dados = excluded.dados, criado = now();
  delete from public.backup_semanal where semana < current_date - 84;
end $$;
revoke all on function public.fazer_backup_semanal() from public, anon, authenticated;
create extension if not exists pg_cron;
select cron.schedule('backup-semanal', '0 6 * * 0', 'select public.fazer_backup_semanal()');

create table if not exists public.push_inscricoes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null, p256dh text not null, auth text not null, criado timestamptz not null default now(),
  primary key (user_id, endpoint));
alter table public.push_inscricoes enable row level security;
create policy ler_push on public.push_inscricoes for select to authenticated using ((select auth.uid()) = user_id);
create policy criar_push on public.push_inscricoes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy alterar_push on public.push_inscricoes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy apagar_push on public.push_inscricoes for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.push_inscricoes from anon, authenticated;
grant select, insert, update, delete on public.push_inscricoes to authenticated;
create table if not exists public.config_interna (chave text primary key, valor text not null);
alter table public.config_interna enable row level security;
revoke all on public.config_interna from anon, authenticated;
create extension if not exists pg_net;
-- chaves (vapid_publica, vapid_privada, vapid_assunto, cron_token) são inseridas à parte em config_interna.
-- Agendamento diário (08:00 em Brasília) da função "avisos":
-- select cron.schedule('avisos-diarios','0 11 * * *', $job$select net.http_post(url := 'https://llqtayvssjsocqagncle.supabase.co/functions/v1/avisos', headers := jsonb_build_object('Content-Type','application/json','x-cron',(select valor from public.config_interna where chave='cron_token')), body := '{}'::jsonb)$job$);
