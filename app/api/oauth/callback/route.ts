import { NextRequest, NextResponse } from "next/server";
import { config, redirectUri } from "@/lib/config";

export const dynamic = "force-dynamic";

/**
 * Recebe o "code" do login do Instagram, troca por um token de longa duração (60 dias)
 * e mostra o token para ser colado na variável IG_ACCESS_TOKEN da Vercel.
 */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const error = req.nextUrl.searchParams.get("error_description");
  if (!code) return html(`<h1>Erro no login</h1><p>${escape(error ?? "Código ausente.")}</p>`, 400);

  const form = new URLSearchParams({
    client_id: config.igAppId,
    client_secret: config.igAppSecret,
    grant_type: "authorization_code",
    redirect_uri: redirectUri(),
    code: code.replace(/#_$/, ""),
  });

  const shortRes = await fetch("https://api.instagram.com/oauth/access_token", {
    method: "POST",
    body: form,
  });
  const short = await shortRes.json();
  if (!shortRes.ok || !short.access_token) {
    return html(`<h1>Falha ao obter token</h1><pre>${escape(JSON.stringify(short, null, 2))}</pre>`, 400);
  }

  const longUrl = new URL("https://graph.instagram.com/access_token");
  longUrl.searchParams.set("grant_type", "ig_exchange_token");
  longUrl.searchParams.set("client_secret", config.igAppSecret);
  longUrl.searchParams.set("access_token", short.access_token);
  const longRes = await fetch(longUrl);
  const long = await longRes.json();
  const token: string = long.access_token ?? short.access_token;

  return html(`
    <h1>Instagram conectado ✅</h1>
    <p>ID da conta: <code>${escape(String(short.user_id ?? ""))}</code></p>
    <p>Copie o token abaixo e cole na variável <code>IG_ACCESS_TOKEN</code> da Vercel. Depois faça um redeploy.</p>
    <textarea readonly rows="6" style="width:100%">${escape(token)}</textarea>
    <p>Validade: ${long.expires_in ? Math.round(long.expires_in / 86400) + " dias" : "curta (1 hora)"}.</p>
  `);
}

function html(content: string, status = 200) {
  return new NextResponse(
    `<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;max-width:640px;margin:40px auto;padding:0 16px">${content}</body>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}
