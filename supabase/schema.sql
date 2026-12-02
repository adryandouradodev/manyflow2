-- ManyFlow: contas do Instagram conectadas (uma linha por conta).
-- Rode no Supabase → SQL Editor. O acesso é só pelo servidor (service role):
-- RLS ligado e sem policies = nenhum acesso pela chave pública.

create table if not exists public.instagram_accounts (
  id text primary key,                         -- ID da conta profissional (entry.id nos webhooks)
  username text,
  token_encrypted text not null,               -- token criptografado (AES-256-GCM) pela aplicação
  keywords text[] not null default '{}',       -- vazio = qualquer comentário
  dm_message text not null default 'Oi! Obrigado pelo comentário. Te mandei aqui no direct as informações.',
  comment_reply text not null default '',      -- vazio = não responde em público
  dm_auto_reply text not null default '',      -- vazio = não responde DMs
  active boolean not null default true,
  webhooks_ok boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.instagram_accounts enable row level security;

-- Projetos novos do Supabase não liberam tabelas criadas por SQL para a API automaticamente.
-- Só o servidor (service_role) acessa; as chaves públicas ficam sem acesso nenhum.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.instagram_accounts to service_role;
revoke all on table public.instagram_accounts from anon, authenticated;

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists touch_instagram_accounts on public.instagram_accounts;
create trigger touch_instagram_accounts before update on public.instagram_accounts
  for each row execute function public.touch_updated_at();
