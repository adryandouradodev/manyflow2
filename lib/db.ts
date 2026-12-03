import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config, parseKeywords } from "./config";
import { decrypt, encrypt } from "./crypto";

export interface Account {
  id: string;
  username: string | null;
  keywords: string[];
  dm_message: string;
  comment_reply: string;
  dm_auto_reply: string;
  active: boolean;
  /** true = responde em todos os posts; false = só nos posts com regra própria. */
  all_posts: boolean;
  webhooks_ok: boolean;
  created_at: string;
}

export interface PostRule {
  account_id: string;
  media_id: string;
  permalink: string | null;
  caption: string | null;
  thumbnail_url: string | null;
  keywords: string[];
  dm_message: string;
  comment_reply: string;
  active: boolean;
  updated_at: string;
}

let client: SupabaseClient | null = null;

export function dbConfigured() {
  return Boolean(config.supabaseUrl && config.supabaseServiceKey && config.encryptionKey);
}

function db() {
  if (!dbConfigured()) throw new Error("Banco não configurado (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, TOKEN_ENCRYPTION_KEY).");
  client ??= createClient(config.supabaseUrl, config.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

const PUBLIC_COLUMNS =
  "id, username, keywords, dm_message, comment_reply, dm_auto_reply, active, all_posts, webhooks_ok, created_at";

export async function listAccounts(): Promise<Account[]> {
  const { data, error } = await db().from("instagram_accounts").select(PUBLIC_COLUMNS).order("created_at");
  if (error) throw new Error(error.message);
  return data as Account[];
}

export async function getAccount(id: string): Promise<Account | null> {
  const { data, error } = await db().from("instagram_accounts").select(PUBLIC_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data as Account | null;
}

/** Conta + token já descriptografado, para o webhook e para listar posts. */
export async function getAccountWithToken(id: string): Promise<(Account & { token: string }) | null> {
  const { data, error } = await db()
    .from("instagram_accounts")
    .select(`${PUBLIC_COLUMNS}, token_encrypted`)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const { token_encrypted, ...account } = data as Account & { token_encrypted: string };
  return { ...account, token: decrypt(token_encrypted) };
}

export async function listAccountsWithToken() {
  const { data, error } = await db().from("instagram_accounts").select("id, username, token_encrypted");
  if (error) throw new Error(error.message);
  return (data as { id: string; username: string | null; token_encrypted: string }[]).map((a) => ({
    id: a.id,
    username: a.username,
    token: decrypt(a.token_encrypted),
  }));
}

/** Conecta (ou reconecta) uma conta. Configurações já salvas são mantidas. */
export async function saveConnectedAccount(input: { id: string; username?: string; token: string; webhooksOk: boolean }) {
  const { data: existing } = await db().from("instagram_accounts").select("id").eq("id", input.id).maybeSingle();
  const base = {
    username: input.username ?? null,
    token_encrypted: encrypt(input.token),
    webhooks_ok: input.webhooksOk,
  };
  const { error } = existing
    ? await db().from("instagram_accounts").update(base).eq("id", input.id)
    : await db().from("instagram_accounts").insert({
        id: input.id,
        ...base,
        // Conta nova herda as configurações antigas das variáveis de ambiente.
        keywords: config.keywords,
        dm_message: config.dmMessage,
        comment_reply: config.commentReply,
        dm_auto_reply: config.dmAutoReply,
      });
  if (error) throw new Error(error.message);
}

export async function updateAccountSettings(
  id: string,
  input: {
    keywords: string;
    dmMessage: string;
    commentReply: string;
    dmAutoReply: string;
    active: boolean;
    allPosts: boolean;
  },
) {
  const { error } = await db()
    .from("instagram_accounts")
    .update({
      keywords: parseKeywords(input.keywords),
      dm_message: input.dmMessage.trim(),
      comment_reply: input.commentReply.trim(),
      dm_auto_reply: input.dmAutoReply.trim(),
      active: input.active,
      all_posts: input.allPosts,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function setWebhooksOk(id: string, ok: boolean) {
  await db().from("instagram_accounts").update({ webhooks_ok: ok }).eq("id", id);
}

export async function deleteAccount(id: string) {
  const { error } = await db().from("instagram_accounts").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------- Regras por post

const RULE_COLUMNS =
  "account_id, media_id, permalink, caption, thumbnail_url, keywords, dm_message, comment_reply, active, updated_at";

export async function listPostRules(accountId: string): Promise<PostRule[]> {
  const { data, error } = await db()
    .from("post_rules")
    .select(RULE_COLUMNS)
    .eq("account_id", accountId)
    .order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as PostRule[];
}

export async function getPostRule(accountId: string, mediaId: string): Promise<PostRule | null> {
  const { data, error } = await db()
    .from("post_rules")
    .select(RULE_COLUMNS)
    .eq("account_id", accountId)
    .eq("media_id", mediaId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as PostRule | null;
}

export async function savePostRule(input: {
  accountId: string;
  mediaId: string;
  permalink?: string | null;
  caption?: string | null;
  thumbnailUrl?: string | null;
  keywords: string;
  dmMessage: string;
  commentReply: string;
  active: boolean;
}) {
  const { error } = await db()
    .from("post_rules")
    .upsert(
      {
        account_id: input.accountId,
        media_id: input.mediaId,
        permalink: input.permalink ?? null,
        caption: input.caption?.slice(0, 500) ?? null,
        thumbnail_url: input.thumbnailUrl ?? null,
        keywords: parseKeywords(input.keywords),
        dm_message: input.dmMessage.trim(),
        comment_reply: input.commentReply.trim(),
        active: input.active,
      },
      { onConflict: "account_id,media_id" },
    );
  if (error) throw new Error(error.message);
}

export async function deletePostRule(accountId: string, mediaId: string) {
  const { error } = await db().from("post_rules").delete().eq("account_id", accountId).eq("media_id", mediaId);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------- Disparos

export type DispatchKind = "dm" | "comment_reply" | "dm_auto";

export interface DispatchRecord {
  accountId: string;
  mediaId: string | null;
  kind: DispatchKind;
  ok: boolean;
}

/** Grava o resultado dos envios. Falha aqui nunca interrompe o webhook. */
export async function recordDispatches(records: DispatchRecord[]) {
  if (records.length === 0) return;
  const { error } = await db()
    .from("dispatches")
    .insert(records.map((r) => ({ account_id: r.accountId, media_id: r.mediaId, kind: r.kind, ok: r.ok })));
  if (error) console.error("[dispatches] falha ao registrar", error.message);
}

interface SummaryRow {
  account_id: string;
  media_id: string | null;
  kind: DispatchKind;
  ok: boolean;
  total: number;
  last_7d: number;
  last_at: string;
}

export interface DispatchStats {
  /** DMs entregues para quem comentou. */
  dms: number;
  dms7d: number;
  /** Respostas públicas publicadas. */
  replies: number;
  /** Respostas automáticas a DMs. */
  dmAuto: number;
  /** Envios recusados pela Meta (qualquer tipo). */
  failed: number;
  lastAt: string | null;
}

export const emptyStats = (): DispatchStats => ({ dms: 0, dms7d: 0, replies: 0, dmAuto: 0, failed: 0, lastAt: null });

/**
 * Contadores agregados. Se a tabela ainda não existir (SQL 003 não executado),
 * devolve vazio em vez de quebrar o painel.
 */
export async function getDispatchSummary(accountId?: string): Promise<SummaryRow[]> {
  const { data, error } = await db().rpc("dispatch_summary", { p_account: accountId ?? null });
  if (error) {
    console.error("[dispatches] falha ao ler resumo", error.message);
    return [];
  }
  return (data ?? []).map((r: SummaryRow) => ({ ...r, total: Number(r.total), last_7d: Number(r.last_7d) }));
}

export function summarize(rows: SummaryRow[], match: (r: SummaryRow) => boolean = () => true): DispatchStats {
  const s = emptyStats();
  for (const r of rows) {
    if (!match(r)) continue;
    if (!r.ok) s.failed += r.total;
    else if (r.kind === "dm") {
      s.dms += r.total;
      s.dms7d += r.last_7d;
    } else if (r.kind === "comment_reply") s.replies += r.total;
    else s.dmAuto += r.total;
    if (!s.lastAt || r.last_at > s.lastAt) s.lastAt = r.last_at;
  }
  return s;
}
