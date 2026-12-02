import { createHmac, timingSafeEqual } from "crypto";
import { config, graphUrl } from "./config";

async function call(token: string, method: "GET" | "POST", path: string, body?: Record<string, unknown>) {
  const res = await fetch(graphUrl(path), {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`[graph] ${method} ${path} falhou`, res.status, JSON.stringify(data));
  }
  return { ok: res.ok, status: res.status, data };
}

/** Envia uma DM para quem comentou (private reply). Uma por comentário, até 7 dias depois. */
export function sendPrivateReply(token: string, igAccountId: string, commentId: string, text: string) {
  return call(token, "POST", `/${igAccountId}/messages`, {
    recipient: { comment_id: commentId },
    message: { text },
  });
}

/** Envia uma DM para um usuário que já mandou mensagem (janela de 24h). */
export function sendDirectMessage(token: string, igAccountId: string, userId: string, text: string) {
  return call(token, "POST", `/${igAccountId}/messages`, {
    recipient: { id: userId },
    message: { text },
  });
}

/** Responde publicamente ao comentário. */
export function replyToComment(token: string, commentId: string, text: string) {
  return call(token, "POST", `/${commentId}/replies`, { message: text });
}

export interface Media {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_product_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
  comments_count?: number;
}

const MEDIA_FIELDS =
  "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,comments_count";

/** Posts mais recentes da conta (feed e reels). `after` é o cursor da próxima página. */
export async function listMedia(token: string, igAccountId: string, after?: string) {
  const params = new URLSearchParams({ fields: MEDIA_FIELDS, limit: "24" });
  if (after) params.set("after", after);
  const r = await call(token, "GET", `/${igAccountId}/media?${params}`);
  return {
    ok: r.ok,
    media: (r.data?.data ?? []) as Media[],
    next: (r.data?.paging?.next ? r.data?.paging?.cursors?.after : undefined) as string | undefined,
  };
}

export async function getMedia(token: string, mediaId: string) {
  const r = await call(token, "GET", `/${mediaId}?fields=${MEDIA_FIELDS}`);
  return r.ok ? (r.data as Media) : null;
}

/** Imagem para exibir: vídeos e reels usam a capa. */
export function mediaPreview(m: Pick<Media, "media_type" | "media_url" | "thumbnail_url">) {
  return m.media_type === "VIDEO" ? m.thumbnail_url : (m.media_url ?? m.thumbnail_url);
}

/** Contas do Instagram liberadas para o token (login unificado). */
export async function listAssignedAccounts(token: string) {
  const r = await call(token, "GET", "/me/assigned_instagram_accounts?fields=id,username");
  const list = (r.data?.data ?? []) as { id: string; username?: string }[];
  return { ...r, accounts: list };
}

/** Liga o envio de webhooks de comentários e mensagens para a conta. */
export function subscribeAccount(igAccountId: string, token: string) {
  return call(token, "POST", `/${igAccountId}/subscribed_apps?subscribed_fields=comments,messages`);
}

/**
 * Confere o cabeçalho X-Hub-Signature-256 com a chave secreta do app.
 * Sem META_APP_SECRET configurada, recusa tudo: aceitar eventos sem assinatura
 * permitiria que qualquer pessoa forjasse comentários e disparasse DMs pela conta.
 */
export function isValidSignature(rawBody: string, header: string | null) {
  if (!config.appSecret) return false;
  if (!header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", config.appSecret).update(rawBody).digest("hex");
  const received = header.slice("sha256=".length);
  if (expected.length !== received.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(received));
}

/** Minúsculas e sem acento: "Cardápio" casa com a palavra-chave "cardapio". */
export function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/** Lista vazia = qualquer texto serve. */
export function matchesKeyword(text: string, keywords: string[]) {
  if (keywords.length === 0) return true;
  const t = normalize(text);
  return keywords.some((k) => t.includes(normalize(k)));
}
