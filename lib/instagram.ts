import { createHmac, timingSafeEqual } from "crypto";
import { config } from "./config";

const graph = () => `https://graph.instagram.com/${config.graphVersion}`;

async function post(path: string, body: Record<string, unknown>) {
  const res = await fetch(`${graph()}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`[instagram] POST ${path} falhou`, res.status, JSON.stringify(data));
  }
  return { ok: res.ok, data };
}

/** Envia uma DM para quem comentou (private reply). Só vale por 7 dias após o comentário. */
export function sendPrivateReply(commentId: string, text: string) {
  return post("/me/messages", {
    recipient: { comment_id: commentId },
    message: { text },
  });
}

/** Envia uma DM para um usuário que já mandou mensagem (janela de 24h). */
export function sendDirectMessage(userId: string, text: string) {
  return post("/me/messages", {
    recipient: { id: userId },
    message: { text },
  });
}

/** Responde publicamente ao comentário. */
export function replyToComment(commentId: string, text: string) {
  return post(`/${commentId}/replies`, { message: text });
}

/** Confere o cabeçalho X-Hub-Signature-256 com a chave secreta do app do Instagram. */
export function isValidSignature(rawBody: string, header: string | null) {
  if (!config.igAppSecret) return true; // sem segredo configurado, não valida
  if (!header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", config.igAppSecret).update(rawBody).digest("hex");
  const received = header.slice("sha256=".length);
  if (expected.length !== received.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(received));
}

export function matchesKeyword(text: string) {
  if (config.keywords.length === 0) return true;
  const t = text.toLowerCase();
  return config.keywords.some((k) => t.includes(k));
}
