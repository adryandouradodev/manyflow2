import { createHmac, timingSafeEqual } from "crypto";
import { config, graphUrl } from "./config";

async function call(method: "GET" | "POST", path: string, body?: Record<string, unknown>, token = config.accessToken) {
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
export function sendPrivateReply(igAccountId: string, commentId: string, text: string) {
  return call("POST", `/${igAccountId}/messages`, {
    recipient: { comment_id: commentId },
    message: { text },
  });
}

/** Envia uma DM para um usuário que já mandou mensagem (janela de 24h). */
export function sendDirectMessage(igAccountId: string, userId: string, text: string) {
  return call("POST", `/${igAccountId}/messages`, {
    recipient: { id: userId },
    message: { text },
  });
}

/** Responde publicamente ao comentário. */
export function replyToComment(commentId: string, text: string) {
  return call("POST", `/${commentId}/replies`, { message: text });
}

/** Contas do Instagram liberadas para o token (login unificado). */
export async function listAssignedAccounts(token = config.accessToken) {
  const r = await call("GET", "/me/assigned_instagram_accounts?fields=id,username", undefined, token);
  const list = (r.data?.data ?? []) as { id: string; username?: string }[];
  return { ...r, accounts: list };
}

/** Liga o envio de webhooks de comentários e mensagens para a conta. */
export function subscribeAccount(igAccountId: string, token = config.accessToken) {
  return call(
    "POST",
    `/${igAccountId}/subscribed_apps?subscribed_fields=comments,messages`,
    undefined,
    token,
  );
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

export function matchesKeyword(text: string) {
  if (config.keywords.length === 0) return true;
  const t = normalize(text);
  return config.keywords.some((k) => t.includes(normalize(k)));
}
