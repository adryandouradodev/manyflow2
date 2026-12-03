import { NextRequest, NextResponse } from "next/server";
import { config } from "@/lib/config";
import { dbConfigured, getAccountWithToken, getPostRule, recordDispatches, type DispatchRecord } from "@/lib/db";
import {
  isValidSignature,
  matchesKeyword,
  replyToComment,
  sendDirectMessage,
  sendPrivateReply,
} from "@/lib/instagram";

export const dynamic = "force-dynamic";

/** Verificação do webhook pela Meta (botão "Verificar e salvar"). */
export function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const mode = p.get("hub.mode");
  const token = p.get("hub.verify_token");
  const challenge = p.get("hub.challenge");

  if (mode === "subscribe" && config.verifyToken && token === config.verifyToken && challenge) {
    return new NextResponse(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

type CommentValue = {
  id: string;
  text?: string;
  from?: { id: string; username?: string };
  parent_id?: string;
  media?: { id: string; media_product_type?: string };
};

type MessagingEvent = {
  sender?: { id: string };
  recipient?: { id: string };
  message?: { text?: string; is_echo?: boolean };
};

type Entry = {
  id: string;
  changes?: { field: string; value: CommentValue }[];
  messaging?: MessagingEvent[];
};

/** O que cada conta responde: vem do banco ou, no modo antigo, das variáveis de ambiente. */
interface AccountSettings {
  token: string;
  keywords: string[];
  dmMessage: string;
  commentReply: string;
  dmAutoReply: string;
  /** Responde em todos os posts (false = só nos posts com regra própria). */
  allPosts: boolean;
  /** Conta salva no banco: pode ter regras por post. */
  fromDb: boolean;
}

interface CommentRule {
  keywords: string[];
  dmMessage: string;
  commentReply: string;
}

/** Regra do post (se houver e estiver ativa) tem prioridade sobre a regra geral da conta. */
async function commentRuleFor(accountId: string, mediaId: string | undefined, s: AccountSettings): Promise<CommentRule | null> {
  if (s.fromDb && mediaId) {
    const rule = await getPostRule(accountId, mediaId);
    if (rule) {
      if (!rule.active) return null;
      return { keywords: rule.keywords, dmMessage: rule.dm_message, commentReply: rule.comment_reply };
    }
  }
  if (!s.allPosts) return null;
  return { keywords: s.keywords, dmMessage: s.dmMessage, commentReply: s.commentReply };
}

async function settingsFor(accountId: string): Promise<AccountSettings | null> {
  if (dbConfigured()) {
    const account = await getAccountWithToken(accountId);
    if (account) {
      if (!account.active) return null;
      return {
        token: account.token,
        keywords: account.keywords,
        dmMessage: account.dm_message,
        commentReply: account.comment_reply,
        dmAutoReply: account.dm_auto_reply,
        allPosts: account.all_posts,
        fromDb: true,
      };
    }
  }
  if (config.accessToken) {
    return {
      token: config.accessToken,
      keywords: config.keywords,
      dmMessage: config.dmMessage,
      commentReply: config.commentReply,
      dmAutoReply: config.dmAutoReply,
      allPosts: true,
      fromDb: false,
    };
  }
  return null;
}

/** Eventos de comentários e mensagens, de qualquer conta conectada. */
export async function POST(req: NextRequest) {
  if (!config.appSecret) {
    console.error("[webhook] META_APP_SECRET não configurada: eventos recusados até configurar na Vercel");
    return new NextResponse("Server misconfigured", { status: 500 });
  }

  const raw = await req.text();
  if (!isValidSignature(raw, req.headers.get("x-hub-signature-256"))) {
    console.warn("[webhook] assinatura inválida");
    return new NextResponse("Invalid signature", { status: 401 });
  }

  let body: { object?: string; entry?: Entry[] };
  try {
    body = JSON.parse(raw);
  } catch {
    return new NextResponse("Bad request", { status: 400 });
  }
  if (body.object !== "instagram") return NextResponse.json({ received: true });

  console.log("[webhook] evento", raw.slice(0, 2000));

  const tasks: Promise<unknown>[] = [];
  const records: DispatchRecord[] = [];

  /** Executa o envio e guarda o resultado para os contadores (só contas do banco). */
  const track = (
    send: Promise<{ ok: boolean }>,
    record: Omit<DispatchRecord, "ok">,
    fromDb: boolean,
  ) =>
    tasks.push(
      send.then((r) => {
        if (fromDb) records.push({ ...record, ok: r.ok });
      }),
    );

  for (const entry of body.entry ?? []) {
    const accountId = entry.id;
    let s: AccountSettings | null;
    try {
      s = await settingsFor(accountId);
    } catch (err) {
      console.error(`[webhook] erro ao carregar a conta ${accountId}`, err);
      continue;
    }
    if (!s) {
      console.warn(`[webhook] conta ${accountId} não conectada ou pausada: evento ignorado`);
      continue;
    }

    for (const change of entry.changes ?? []) {
      if (change.field !== "comments") continue;
      const c = change.value;
      if (!c?.id || c.from?.id === accountId) continue; // ignora comentários da própria conta

      let rule: CommentRule | null;
      try {
        rule = await commentRuleFor(accountId, c.media?.id, s);
      } catch (err) {
        console.error(`[webhook] erro ao carregar regra do post ${c.media?.id}`, err);
        continue;
      }
      if (!rule || !matchesKeyword(c.text ?? "", rule.keywords)) continue;

      const mediaId = c.media?.id ?? null;
      track(sendPrivateReply(s.token, accountId, c.id, rule.dmMessage), { accountId, mediaId, kind: "dm" }, s.fromDb);
      if (rule.commentReply) {
        track(replyToComment(s.token, c.id, rule.commentReply), { accountId, mediaId, kind: "comment_reply" }, s.fromDb);
      }
    }

    for (const ev of entry.messaging ?? []) {
      if (!s.dmAutoReply) continue;
      if (!ev.sender?.id || ev.message?.is_echo || ev.sender.id === accountId) continue;
      if (!ev.message?.text || !matchesKeyword(ev.message.text, s.keywords)) continue;
      track(sendDirectMessage(s.token, accountId, ev.sender.id, s.dmAutoReply), { accountId, mediaId: null, kind: "dm_auto" }, s.fromDb);
    }
  }

  await Promise.allSettled(tasks);
  if (records.length) await recordDispatches(records).catch((err) => console.error("[webhook] contadores", err));
  return NextResponse.json({ received: true });
}
