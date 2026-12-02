-- ManyFlow: automações por post (rode depois do schema.sql).
-- Cada linha liga um post específico a palavras-chave e mensagens próprias.

alter table public.instagram_accounts
  add column if not exists all_posts boolean not null default true; -- false = só posts com regra própria

create table if not exists public.post_rules (
  account_id text not null references public.instagram_accounts (id) on delete cascade,
  media_id text not null,                      -- ID do post (value.media.id no webhook de comentários)
  permalink text,
  caption text,
  thumbnail_url text,
  keywords text[] not null default '{}',       -- vazio = qualquer comentário no post
  dm_message text not null,
  comment_reply text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (account_id, media_id)
);

alter table public.post_rules enable row level security;

grant select, insert, update, delete on table public.post_rules to service_role;
revoke all on table public.post_rules from anon, authenticated;

drop trigger if exists touch_post_rules on public.post_rules;
create trigger touch_post_rules before update on public.post_rules
  for each row execute function public.touch_updated_at();
