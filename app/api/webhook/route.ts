import { NextRequest, NextResponse } from "next/server";
import { config } from "@/lib/config";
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

/** Eventos de comentários e mensagens. */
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

    for (const change of entry.changes ?? []) {
      if (change.field !== "comments") continue;
      const c = change.value;
      if (!c?.id || c.from?.id === accountId) continue; // ignora comentários da própria conta
      if (!matchesKeyword(c.text ?? "")) continue;

      tasks.push(sendPrivateReply(accountId, c.id, config.dmMessage));
      if (config.commentReply) tasks.push(replyToComment(c.id, config.commentReply));
    }

    for (const ev of entry.messaging ?? []) {
      if (!config.dmAutoReply) continue;
      if (!ev.sender?.id || ev.message?.is_echo || ev.sender.id === accountId) continue;
      if (!ev.message?.text || !matchesKeyword(ev.message.text)) continue;
      tasks.push(sendDirectMessage(accountId, ev.sender.id, config.dmAutoReply));
    }
  }

  await Promise.allSettled(tasks);
  return NextResponse.json({ received: true });
}
