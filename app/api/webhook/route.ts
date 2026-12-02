import { NextRequest, NextResponse } from "next/server";
import { config } from "@/lib/config";
import { dbConfigured, getAccountWithToken } from "@/lib/db";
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
      if (!matchesKeyword(c.text ?? "", s.keywords)) continue;

      tasks.push(sendPrivateReply(s.token, accountId, c.id, s.dmMessage));
      if (s.commentReply) tasks.push(replyToComment(s.token, c.id, s.commentReply));
    }

    for (const ev of entry.messaging ?? []) {
      if (!s.dmAutoReply) continue;
      if (!ev.sender?.id || ev.message?.is_echo || ev.sender.id === accountId) continue;
      if (!ev.message?.text || !matchesKeyword(ev.message.text, s.keywords)) continue;
      tasks.push(sendDirectMessage(s.token, accountId, ev.sender.id, s.dmAutoReply));
    }
  }

  await Promise.allSettled(tasks);
  return NextResponse.json({ received: true });
}
